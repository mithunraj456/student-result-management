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

// Default Admin Credentials
const DEFAULT_ADMIN_ID = process.env.ADMIN_ID || 'admin';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';

// Admin Settings Schema (Stores custom Admin Password & Theme in MongoDB)
const adminConfigSchema = new mongoose.Schema({
  key: { type: String, default: 'main_admin', unique: true },
  adminId: { type: String, required: true },
  password: { type: String, required: true },
  theme: { type: String, default: 'dark' }
});
const AdminConfig = mongoose.model('AdminConfig', adminConfigSchema);

// Student Schema (Theory + Laboratory Subjects)
const studentSchema = new mongoose.Schema({
  rollNo: { type: String, required: true, unique: true },
  regNo: { type: String, required: true },
  password: { type: String, required: true },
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

async function getAdminCredentials() {
  let config = await AdminConfig.findOne({ key: 'main_admin' });
  if (!config) {
    config = await AdminConfig.create({
      key: 'main_admin',
      adminId: DEFAULT_ADMIN_ID,
      password: DEFAULT_ADMIN_PASS,
      theme: 'dark'
    });
  }
  return config;
}

// Get Global Theme
app.get('/api/theme', async (req, res) => {
  try {
    const config = await getAdminCredentials();
    res.json({ theme: config.theme || 'dark' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Global Theme (Admin Only)
app.post('/api/admin/theme', async (req, res) => {
  try {
    const { theme } = req.body;
    if (!['dark', 'light'].includes(theme)) {
      return res.status(400).json({ error: 'Invalid theme option' });
    }
    const config = await getAdminCredentials();
    config.theme = theme;
    await config.save();
    res.json({ message: `Portal theme switched to ${theme} mode`, theme: config.theme });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unified Login Route (Admin & Student User)
app.post('/api/login', async (req, res) => {
  try {
    const { role, userId, password } = req.body;

    if (role === 'admin') {
      const admin = await getAdminCredentials();
      if (userId.trim() === admin.adminId && password === admin.password) {
        return res.json({
          role: 'admin',
          adminId: admin.adminId,
          name: 'Controller of Examinations (Admin)'
        });
      }
      return res.status(401).json({ error: 'Invalid Admin ID or Password' });
    }

    const student = await Student.findOne({ rollNo: userId.trim() });
    if (!student) {
      return res.status(404).json({ error: 'Student Roll Number not found' });
    }
    if (student.password !== password) {
      return res.status(401).json({ error: 'Incorrect Password' });
    }

    res.json({
      role: 'student',
      rollNo: student.rollNo,
      name: student.name
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Change Admin Password Route
app.post('/api/admin/change-password', async (req, res) => {
  try {
    const { currentPassword, newAdminId, newPassword } = req.body;
    const admin = await getAdminCredentials();

    if (currentPassword !== admin.password) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    if (!newPassword || newPassword.trim().length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters' });
    }

    if (newAdminId && newAdminId.trim()) {
      admin.adminId = newAdminId.trim();
    }
    admin.password = newPassword.trim();
    await admin.save();

    res.json({
      message: 'Admin credentials updated permanently in MongoDB!',
      adminId: admin.adminId
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 1. Add Single Student (Admin Only)
app.post('/api/students', async (req, res) => {
  try {
    const {
      rollNo, regNo, password, session, name, fatherName, motherName,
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

    const studentPassword = (password && password.trim()) ? password.trim() : regNo.trim();

    const newStudent = await Student.create({
      rollNo: computed.rollNo,
      regNo,
      password: studentPassword,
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
        password: newStudent.password,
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

// 1B. Bulk CSV Result Upload (Computes every student via C++ Engine & Saves to MongoDB)
app.post('/api/students/bulk', async (req, res) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'No valid student records found in CSV' });
    }

    let inserted = 0;
    let skipped = 0;
    const errors = [];

    for (const row of records) {
      const cleanRoll = String(row.rollNo || '').trim();
      if (!cleanRoll || !row.name) {
        skipped++;
        continue;
      }

      const exists = await Student.findOne({ rollNo: cleanRoll });
      if (exists) {
        skipped++;
        errors.push(`${cleanRoll} (Already exists)`);
        continue;
      }

      const subjects = row.subjects;
      const internalMarks = row.internalMarks.map(Number);
      const endSemMarks = row.endSemMarks.map(Number);
      const credits = subjects.map((s) => Number(s.credits || 3.0));

      const computed = await executeCpp([
        'calc',
        cleanRoll,
        row.name.trim(),
        internalMarks.join(','),
        endSemMarks.join(','),
        credits.join(',')
      ]);

      const regNoStr = String(row.regNo || cleanRoll).trim();
      const passStr = (row.password && String(row.password).trim())
        ? String(row.password).trim()
        : regNoStr;

      await Student.create({
        rollNo: computed.rollNo,
        regNo: regNoStr,
        password: passStr,
        session: row.session || '2025-26',
        name: computed.name,
        fatherName: row.fatherName || '—',
        motherName: row.motherName || '—',
        collegeName: row.collegeName || 'Budge Budge Institute of Technology (BBIT)',
        universityName: row.universityName || 'Maulana Abul Kalam Azad University of Technology (MAKAUT)',
        year: row.year || '1st Year',
        semester: row.semester || '2nd Semester',
        subjects,
        photo: '',
        internalMarks,
        endSemMarks,
        credits,
        total: computed.total,
        percentage: computed.percentage,
        sgpa: computed.sgpa,
        grade: computed.grade,
        status: computed.status
      });

      inserted++;
    }

    res.json({
      message: `Bulk Publish Complete: ${inserted} added via C++ Engine, ${skipped} skipped.`,
      inserted,
      skipped,
      errors
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get All / Merit List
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

// 3. Search / Fetch Single Student
app.get('/api/students/:rollNo', async (req, res) => {
  try {
    const rows = await Student.find({});
    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });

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
    if (result.error) return res.status(404).json(result);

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

// 3B. Public QR Verification Route (No Login Required)
app.get('/api/verify/:rollNo', async (req, res) => {
  try {
    const student = await Student.findOne({ rollNo: req.params.rollNo.trim() });
    if (!student) {
      return res.status(404).json({ valid: false, error: 'Invalid or Unverified Roll Number' });
    }
    res.json({
      valid: true,
      rollNo: student.rollNo,
      regNo: student.regNo,
      name: student.name,
      collegeName: student.collegeName,
      universityName: student.universityName,
      year: student.year,
      semester: student.semester,
      session: student.session,
      total: student.total,
      percentage: student.percentage,
      sgpa: student.sgpa,
      status: student.status,
      photo: student.photo || ''
    });
  } catch (err) {
    res.status(500).json({ valid: false, error: err.message });
  }
});

// 3C. Edit / Update Student Record & Recalculate SGPA via C++ Engine (Admin Only)
app.put('/api/students/:rollNo', async (req, res) => {
  try {
    const targetRoll = req.params.rollNo.trim();
    const existing = await Student.findOne({ rollNo: targetRoll });
    if (!existing) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    const {
      regNo, password, session, name, fatherName, motherName,
      collegeName, universityName, year, semester, subjects, photo,
      internalMarks, endSemMarks
    } = req.body;

    const credits = subjects.map((s) => s.credits || 3.0);
    const computed = await executeCpp([
      'calc',
      targetRoll,
      name,
      internalMarks.join(','),
      endSemMarks.join(','),
      credits.join(',')
    ]);

    existing.regNo = regNo;
    if (password && password.trim()) {
      existing.password = password.trim();
    }
    existing.session = session;
    existing.name = computed.name;
    existing.fatherName = fatherName;
    existing.motherName = motherName;
    existing.collegeName = collegeName;
    existing.universityName = universityName;
    existing.year = year;
    existing.semester = semester;
    existing.subjects = subjects;
    if (photo !== undefined) existing.photo = photo;
    existing.internalMarks = internalMarks;
    existing.endSemMarks = endSemMarks;
    existing.credits = credits;
    existing.total = computed.total;
    existing.percentage = computed.percentage;
    existing.sgpa = computed.sgpa;
    existing.grade = computed.grade;
    existing.status = computed.status;

    await existing.save();

    res.json({
      message: 'Student record recalculated via C++ & updated in MongoDB!',
      student: existing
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