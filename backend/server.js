const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// MongoDB Atlas Connection
const MONGO_URI = process.env.MONGO_URI;
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('MongoDB Atlas Connected Successfully'))
  .catch((err) => console.error('MongoDB Connection Error:', err.message));

// Student Schema
const studentSchema = new mongoose.Schema({
  rollNo: { type: String, required: true, unique: true },
  regNo: { type: String, required: true },
  session: { type: String, required: true },
  name: { type: String, required: true },
  fatherName: { type: String, required: true },
  motherName: { type: String, required: true },
  collegeName: { type: String, required: true },
  universityName: { type: String, required: true },
  year: { type: String, required: true },
  semester: { type: String, required: true },
  subjects: { type: Array, required: true },
  photo: { type: String, default: '' },
  internalMarks: { type: [Number], required: true },
  endSemMarks: { type: [Number], required: true },
  credits: { type: [Number], required: true },
  total: Number,
  percentage: Number,
  sgpa: Number,
  grade: String,
  status: String
});

const Student = mongoose.model('Student', studentSchema);

const cppBinary = path.join(
  __dirname,
  'cpp_engine',
  process.platform === 'win32' ? 'engine.exe' : 'engine'
);

function executeCpp(args, stdinData = '') {
  return new Promise((resolve, reject) => {
    const child = spawn(cppBinary, args);
    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));

    child.on('close', (code) => {
      if (code !== 0) return reject(new Error(stderr || 'C++ process failed'));
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error('Invalid C++ output: ' + stdout));
      }
    });

    if (stdinData) child.stdin.write(stdinData);
    child.stdin.end();
  });
}

// 1. Add Student -> C++ calculates SGPA & saves permanently to MongoDB Atlas
app.post('/api/students', async (req, res) => {
  try {
    const {
      rollNo, regNo, session, name, fatherName, motherName,
      collegeName, universityName, year, semester, subjects, photo,
      internalMarks, endSemMarks
    } = req.body;

    const exists = await Student.findOne({ rollNo });
    if (exists) {
      return res.status(400).json({ error: 'University Roll Number already exists' });
    }

    const credits = subjects.map((s) => s.credits || 3.0);
    const computed = await executeCpp([
      'calc',
      rollNo,
      name,
      internalMarks.join(','),
      endSemMarks.join(','),
      credits.join(',')
    ]);

    const newStudent = await Student.create({
      rollNo: computed.rollNo,
      regNo,
      session,
      name: computed.name,
      fatherName,
      motherName,
      collegeName,
      universityName,
      year,
      semester,
      subjects,
      photo: photo || '',
      internalMarks,
      endSemMarks,
      credits,
      total: computed.total,
      percentage: computed.percentage,
      sgpa: computed.sgpa,
      grade: computed.grade,
      status: computed.status
    });

    res.status(201).json({
      message: 'Official result generated via C++ Engine & saved to MongoDB',
      student: {
        ...computed,
        regNo: newStudent.regNo,
        session: newStudent.session,
        fatherName: newStudent.fatherName,
        motherName: newStudent.motherName,
        collegeName: newStudent.collegeName,
        universityName: newStudent.universityName,
        year: newStudent.year,
        semester: newStudent.semester,
        subjects: newStudent.subjects,
        photo: newStudent.photo
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get All / Merit List (Sorted by SGPA via C++ Merge Sort)
app.get('/api/students', async (req, res) => {
  try {
    const rows = await Student.find({});
    if (rows.length === 0) return res.json([]);

    const profileMap = new Map(rows.map((r) => [r.rollNo, r]));
    const serialized = rows
      .map((r) => {
        const ca = r.internalMarks.join(',');
        const ese = r.endSemMarks.join(',');
        const cr = r.credits.join(',');
        return `${r.rollNo}|${r.name}|${ca}|${ese}|${cr}`;
      })
      .join('\n');

    const args = req.query.sort === 'rank' ? ['list', 'rank'] : ['list'];
    const cppSorted = await executeCpp(args, serialized);

    const enriched = cppSorted.map((item) => {
      const prof = profileMap.get(item.rollNo) || {};
      return {
        ...item,
        regNo: prof.regNo || '',
        session: prof.session || '',
        fatherName: prof.fatherName || '',
        motherName: prof.motherName || '',
        collegeName: prof.collegeName || '',
        universityName: prof.universityName || '',
        year: prof.year || '',
        semester: prof.semester || '',
        subjects: prof.subjects || [],
        photo: prof.photo || ''
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Search by Roll No (via C++ Search)
app.get('/api/students/:rollNo', async (req, res) => {
  try {
    const rows = await Student.find({});
    if (rows.length === 0) return res.json({ error: 'Student not found' });

    const profileMap = new Map(rows.map((r) => [r.rollNo, r]));
    const serialized = rows
      .map((r) => {
        const ca = r.internalMarks.join(',');
        const ese = r.endSemMarks.join(',');
        const cr = r.credits.join(',');
        return `${r.rollNo}|${r.name}|${ca}|${ese}|${cr}`;
      })
      .join('\n');

    const result = await executeCpp(['search', req.params.rollNo], serialized);
    if (result.error) return res.json(result);

    const prof = profileMap.get(result.rollNo) || {};
    res.json({
      ...result,
      regNo: prof.regNo || '',
      session: prof.session || '',
      fatherName: prof.fatherName || '',
      motherName: prof.motherName || '',
      collegeName: prof.collegeName || '',
      universityName: prof.universityName || '',
      year: prof.year || '',
      semester: prof.semester || '',
      subjects: prof.subjects || [],
      photo: prof.photo || ''
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Delete Student
app.delete('/api/students/:rollNo', async (req, res) => {
  try {
    await Student.deleteOne({ rollNo: req.params.rollNo });
    res.json({ message: 'Deleted from MongoDB' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Official College Result Server running on port ${PORT}`));