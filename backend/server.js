const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const crypto = require('crypto');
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

// Default Admin Credentials & JWT Secret
const DEFAULT_ADMIN_ID = process.env.ADMIN_ID || 'admin';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';
const JWT_SECRET = process.env.JWT_SECRET || 'makaut_bbit_exam_cell_secret_2026';

// --- CRYPTO PASSWORD HASHING & JWT HELPERS (Built-in Node Crypto) ---
function hashPassword(plain) {
  if (!plain) return '';
  if (plain.startsWith('scrypt:')) return plain;
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(plain, stored) {
  if (!plain || !stored) return false;
  if (!stored.startsWith('scrypt:')) {
    // Backward-compatible check for legacy plain-text passwords
    return plain === stored;
  }
  const [, salt, originalHash] = stored.split(':');
  const hashBuffer = crypto.scryptSync(plain, salt, 64);
  const origBuffer = Buffer.from(originalHash, 'hex');
  if (hashBuffer.length !== origBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, origBuffer);
}

function signToken(payloadObj) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ ...payloadObj, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12 })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

function verifyToken(token) {
  try {
    const [header, payload, signature] = token.split('.');
    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest('base64url');
    if (signature !== expectedSig) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

// Middleware: Protect Admin-Only API Routes
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'admin') {
    return res.status(401).json({ error: 'Unauthorized: Valid Admin session required. Please re-login.' });
  }
  req.admin = decoded;
  next();
}

// Admin Settings Schema
const adminConfigSchema = new mongoose.Schema({
  key: { type: String, default: 'main_admin', unique: true },
  adminId: { type: String, required: true },
  password: { type: String, required: true },
  theme: { type: String, default: 'dark' }
});
const AdminConfig = mongoose.model('AdminConfig', adminConfigSchema);

// Multi-Semester Student Result Schema (Unique per Roll No + Semester)
const studentSchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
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
studentSchema.index({ rollNo: 1, semester: 1 }, { unique: true });
const Student = mongoose.model('Student', studentSchema);

// Drop legacy single-field rollNo_1 unique index if present so multi-semester works seamlessly
mongoose.connection.once('open', async () => {
  try {
    await Student.collection.dropIndex('rollNo_1');
    console.log('Upgraded index to multi-semester (rollNo + semester)');
  } catch {
    // Index already upgraded or does not exist
  }
});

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
      password: hashPassword(DEFAULT_ADMIN_PASS),
      theme: 'dark'
    });
  }
  return config;
}

// Compute Multi-Semester CGPA & XP Backlogs for a Roll Number
async function computeAcademicSummary(rollNo) {
  const allSems = await Student.find({ rollNo });
  if (allSems.length === 0) return { cgpa: 0, semestersCount: 0, backlogs: [], semesterHistory: [] };

  let totalCr = 0;
  let totalCrPts = 0;
  const backlogs = [];
  const semesterHistory = [];

  for (const s of allSems) {
    const semCredits = (s.credits || []).reduce((a, b) => a + Number(b || 0), 0);
    totalCr += semCredits;
    totalCrPts += Number(s.sgpa || 0) * semCredits;

    semesterHistory.push({
      year: s.year,
      semester: s.semester,
      session: s.session,
      sgpa: s.sgpa,
      status: s.status
    });

    (s.subjects || []).forEach((sub, idx) => {
      const m = Number((s.internalMarks?.[idx] || 0) + (s.endSemMarks?.[idx] || 0));
      if (m < 40) {
        backlogs.push({
          semester: s.semester,
          code: sub.code,
          name: sub.name,
          marks: m
        });
      }
    });
  }

  const cgpa = totalCr > 0 ? Number((totalCrPts / totalCr).toFixed(2)) : 0;
  return { cgpa, semestersCount: allSems.length, backlogs, semesterHistory };
}

// Public Theme Route
app.get('/api/theme', async (req, res) => {
  try {
    const config = await getAdminCredentials();
    res.json({ theme: config.theme || 'dark' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin-Only Theme Update
app.post('/api/admin/theme', requireAdmin, async (req, res) => {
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

// Unified Login Route (Issues Signed JWT Token + Auto-Upgrades Legacy Plain Passwords)
app.post('/api/login', async (req, res) => {
  try {
    const { role, userId, password } = req.body;

    if (role === 'admin') {
      const admin = await getAdminCredentials();
      if (userId.trim() === admin.adminId && verifyPassword(password, admin.password)) {
        if (!admin.password.startsWith('scrypt:')) {
          admin.password = hashPassword(password);
          await admin.save();
        }
        const token = signToken({ role: 'admin', adminId: admin.adminId });
        return res.json({
          role: 'admin',
          adminId: admin.adminId,
          name: 'Controller of Examinations (Admin)',
          token
        });
      }
      return res.status(401).json({ error: 'Invalid Admin ID or Password' });
    }

    const studentRecords = await Student.find({ rollNo: userId.trim() });
    if (studentRecords.length === 0) {
      return res.status(404).json({ error: 'Student Roll Number not found' });
    }

    const matched = studentRecords.find((s) => verifyPassword(password, s.password));
    if (!matched) {
      return res.status(401).json({ error: 'Incorrect Password' });
    }

    if (!matched.password.startsWith('scrypt:')) {
      await Student.updateMany(
        { rollNo: userId.trim() },
        { $set: { password: hashPassword(password) } }
      );
    }

    const token = signToken({ role: 'student', rollNo: matched.rollNo });
    res.json({
      role: 'student',
      rollNo: matched.rollNo,
      name: matched.name,
      token
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Change Password (Hashed & JWT Protected)
app.post('/api/admin/change-password', requireAdmin, async (req, res) => {
  try {
    const { currentPassword, newAdminId, newPassword } = req.body;
    const admin = await getAdminCredentials();

    if (!verifyPassword(currentPassword, admin.password)) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    if (!newPassword || newPassword.trim().length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters' });
    }

    if (newAdminId && newAdminId.trim()) {
      admin.adminId = newAdminId.trim();
    }
    admin.password = hashPassword(newPassword.trim());
    await admin.save();

    const newToken = signToken({ role: 'admin', adminId: admin.adminId });
    res.json({
      message: 'Admin credentials hashed & saved permanently in MongoDB!',
      adminId: admin.adminId,
      token: newToken
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 1. Add Single Semester Result (Admin Protected)
app.post('/api/students', requireAdmin, async (req, res) => {
  try {
    const {
      rollNo, regNo, password, session, name, fatherName, motherName,
      collegeName, universityName, year, semester, subjects, photo,
      internalMarks, endSemMarks
    } = req.body;

    const cleanRoll = rollNo.trim();
    const exists = await Student.findOne({ rollNo: cleanRoll, semester });
    if (exists) {
      return res.status(400).json({ error: `${semester} result already exists for Roll No ${cleanRoll}. Use Edit to modify.` });
    }

    const credits = subjects.map((s) => s.credits || 3.0);
    const computed = await executeCpp([
      'calc',
      cleanRoll,
      name,
      internalMarks.join(','),
      endSemMarks.join(','),
      credits.join(',')
    ]);

    // Reuse existing student's password if adding a new semester for same Roll No
    const prevSem = await Student.findOne({ rollNo: cleanRoll });
    let finalHashedPass;
    if (password && password.trim()) {
      finalHashedPass = hashPassword(password.trim());
    } else if (prevSem) {
      finalHashedPass = prevSem.password;
    } else {
      finalHashedPass = hashPassword(regNo.trim());
    }

    const newStudent = await Student.create({
      rollNo: computed.rollNo,
      regNo,
      password: finalHashedPass,
      session,
      name: computed.name,
      fatherName,
      motherName,
      collegeName,
      universityName,
      year,
      semester,
      subjects,
      photo: photo || (prevSem ? prevSem.photo : ''),
      internalMarks,
      endSemMarks,
      credits,
      total: computed.total,
      percentage: computed.percentage,
      sgpa: computed.sgpa,
      grade: computed.grade,
      status: computed.status
    });

    const summary = await computeAcademicSummary(cleanRoll);

    res.status(201).json({
      message: `Published ${semester} result (SGPA ${computed.sgpa}) & updated CGPA (${summary.cgpa})`,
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
        photo: newStudent.photo,
        ...summary
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 1B. Bulk CSV Result Upload (Admin Protected)
app.post('/api/students/bulk', requireAdmin, async (req, res) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'No valid student records found in CSV' });
    }

    let inserted = 0;
    let skipped = 0;

    for (const row of records) {
      const cleanRoll = String(row.rollNo || '').trim();
      const targetSem = row.semester || '2nd Semester';
      if (!cleanRoll || !row.name) {
        skipped++;
        continue;
      }

      const exists = await Student.findOne({ rollNo: cleanRoll, semester: targetSem });
      if (exists) {
        skipped++;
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
      const rawPass = (row.password && String(row.password).trim())
        ? String(row.password).trim()
        : regNoStr;

      await Student.create({
        rollNo: computed.rollNo,
        regNo: regNoStr,
        password: hashPassword(rawPass),
        session: row.session || '2025-26',
        name: computed.name,
        fatherName: row.fatherName || '—',
        motherName: row.motherName || '—',
        collegeName: row.collegeName || 'Budge Budge Institute of Technology (BBIT)',
        universityName: row.universityName || 'Maulana Abul Kalam Azad University of Technology (MAKAUT)',
        year: row.year || '1st Year',
        semester: targetSem,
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
      skipped
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get All / Merit List (Enriched with Multi-Semester CGPA & Backlogs)
app.get('/api/students', async (req, res) => {
  try {
    const rows = await Student.find({});
    if (rows.length === 0) return res.json([]);

    // Use unique composite key rollNo__semester so C++ engine ranks all semester entries cleanly
    const profileMap = new Map(rows.map((r) => [`${r.rollNo}__${r.semester}`, r]));
    const serialized = rows
      .map((r) => {
        const ca = r.internalMarks.join(',');
        const ese = r.endSemMarks.join(',');
        const cr = r.credits.join(',');
        return `${r.rollNo}__${r.semester}|${r.name}|${ca}|${ese}|${cr}`;
      })
      .join('\n');

    const args = req.query.sort === 'rank' ? ['list', 'rank'] : ['list'];
    const cppSorted = await executeCpp(args, serialized);

    // Precompute CGPA & Backlogs per Roll Number
    const uniqueRolls = [...new Set(rows.map((r) => r.rollNo))];
    const summaryMap = new Map();
    for (const rNo of uniqueRolls) {
      summaryMap.set(rNo, await computeAcademicSummary(rNo));
    }

    const enriched = cppSorted.map((item) => {
      const prof = profileMap.get(item.rollNo) || {};
      const realRoll = prof.rollNo || item.rollNo.split('__')[0];
      const summary = summaryMap.get(realRoll) || { cgpa: item.sgpa, semestersCount: 1, backlogs: [], semesterHistory: [] };
      return {
        ...item,
        rollNo: realRoll,
        regNo: prof.regNo || '',
        session: prof.session || '',
        fatherName: prof.fatherName || '',
        motherName: prof.motherName || '',
        collegeName: prof.collegeName || '',
        universityName: prof.universityName || '',
        year: prof.year || '',
        semester: prof.semester || '',
        subjects: prof.subjects || [],
        photo: prof.photo || '',
        ...summary
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Search / Fetch Student Records (Supports Multiple Semesters for Same Roll No)
app.get('/api/students/:rollNo', async (req, res) => {
  try {
    const targetRoll = req.params.rollNo.trim();
    const matchedDocs = await Student.find({ rollNo: targetRoll });
    if (matchedDocs.length === 0) return res.status(404).json({ error: 'Student not found' });

    const targetSem = req.query.semester;
    const chosenDoc = targetSem
      ? matchedDocs.find((d) => d.semester === targetSem) || matchedDocs[matchedDocs.length - 1]
      : matchedDocs[matchedDocs.length - 1];

    const serialized = `${chosenDoc.rollNo}|${chosenDoc.name}|${chosenDoc.internalMarks.join(',')}|${chosenDoc.endSemMarks.join(',')}|${chosenDoc.credits.join(',')}`;
    const result = await executeCpp(['search', chosenDoc.rollNo], serialized);
    if (result.error) return res.status(404).json(result);

    const summary = await computeAcademicSummary(targetRoll);

    res.json({
      ...result,
      regNo: chosenDoc.regNo || '',
      session: chosenDoc.session || '',
      fatherName: chosenDoc.fatherName || '',
      motherName: chosenDoc.motherName || '',
      collegeName: chosenDoc.collegeName || '',
      universityName: chosenDoc.universityName || '',
      year: chosenDoc.year || '',
      semester: chosenDoc.semester || '',
      subjects: chosenDoc.subjects || [],
      photo: chosenDoc.photo || '',
      ...summary
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3B. Public QR Verification Route (Includes CGPA & Semester History)
app.get('/api/verify/:rollNo', async (req, res) => {
  try {
    const targetRoll = req.params.rollNo.trim();
    const docs = await Student.find({ rollNo: targetRoll });
    if (docs.length === 0) {
      return res.status(404).json({ valid: false, error: 'Invalid or Unverified Roll Number' });
    }
    const latest = docs[docs.length - 1];
    const summary = await computeAcademicSummary(targetRoll);

    res.json({
      valid: true,
      rollNo: latest.rollNo,
      regNo: latest.regNo,
      name: latest.name,
      collegeName: latest.collegeName,
      universityName: latest.universityName,
      year: latest.year,
      semester: latest.semester,
      session: latest.session,
      total: latest.total,
      percentage: latest.percentage,
      sgpa: latest.sgpa,
      status: latest.status,
      photo: latest.photo || '',
      cgpa: summary.cgpa,
      semestersCount: summary.semestersCount,
      backlogsCount: summary.backlogs.length
    });
  } catch (err) {
    res.status(500).json({ valid: false, error: err.message });
  }
});

// 3C. Edit / Update Student Semester Record (Admin Protected)
app.put('/api/students/:rollNo', requireAdmin, async (req, res) => {
  try {
    const targetRoll = req.params.rollNo.trim();
    const {
      regNo, password, session, name, fatherName, motherName,
      collegeName, universityName, year, semester, subjects, photo,
      internalMarks, endSemMarks
    } = req.body;

    const existing = await Student.findOne({ rollNo: targetRoll, semester });
    if (!existing) {
      return res.status(404).json({ error: `Record for ${targetRoll} (${semester}) not found` });
    }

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
      const hashed = hashPassword(password.trim());
      await Student.updateMany({ rollNo: targetRoll }, { $set: { password: hashed } });
      existing.password = hashed;
    }
    existing.session = session;
    existing.name = computed.name;
    existing.fatherName = fatherName;
    existing.motherName = motherName;
    existing.collegeName = collegeName;
    existing.universityName = universityName;
    existing.year = year;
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
    const summary = await computeAcademicSummary(targetRoll);

    res.json({
      message: `Updated ${semester} (SGPA ${computed.sgpa}) & CGPA (${summary.cgpa})!`,
      student: { ...existing.toObject(), ...summary }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Delete Student Semester Record (Admin Protected)
app.delete('/api/students/:rollNo', requireAdmin, async (req, res) => {
  try {
    const query = { rollNo: req.params.rollNo.trim() };
    if (req.query.semester) query.semester = req.query.semester;
    await Student.deleteOne(query);
    res.json({ message: 'Deleted from MongoDB' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Official College Result Server running on port ${PORT}`));