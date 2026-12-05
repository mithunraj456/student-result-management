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

// --- CRYPTO PASSWORD HASHING & JWT HELPERS ---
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

function requireStudent(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'student') {
    return res.status(401).json({ error: 'Unauthorized: Valid Student session required. Please re-login.' });
  }
  req.student = decoded;
  next();
}

// --- SCHEMAS ---
const adminConfigSchema = new mongoose.Schema({
  key: { type: String, default: 'main_admin', unique: true },
  adminId: { type: String, required: true },
  password: { type: String, required: true },
  theme: { type: String, default: 'light' },
  notice: {
    type: String,
    default: '📢 MAKAUT B.Tech Semester Results Published! Download Consolidated Transcript, Admit Card & QR Grade Card online.'
  }
});
const AdminConfig = mongoose.model('AdminConfig', adminConfigSchema);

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
  status: String,
  graceApplied: { type: Boolean, default: false }
});
studentSchema.index({ rollNo: 1, semester: 1 }, { unique: true });
const Student = mongoose.model('Student', studentSchema);

const scrutinySchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
  studentName: { type: String, required: true },
  semester: { type: String, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  currentMarks: { type: Number, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  adminNote: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});
const ScrutinyRequest = mongoose.model('ScrutinyRequest', scrutinySchema);

// Security Audit Log Schema (Tamper-Proof Examination Trail)
const auditLogSchema = new mongoose.Schema({
  actor: { type: String, required: true },
  action: { type: String, required: true },
  target: { type: String, required: true },
  details: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
});
const AuditLog = mongoose.model('AuditLog', auditLogSchema);

async function logAudit(actor, action, target, details = '') {
  try {
    await AuditLog.create({ actor, action, target, details });
  } catch {
    // Non-blocking audit logger
  }
}

mongoose.connection.once('open', async () => {
  try {
    await Student.collection.dropIndex('rollNo_1');
  } catch {
    // Index already upgraded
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
      theme: 'light',
      notice: '📢 MAKAUT B.Tech Semester Results Published! Download Consolidated Transcript, Admit Card & QR Grade Card online.'
    });
  }
  return config;
}

async function computeAcademicSummary(rollNo) {
  const allSems = await Student.find({ rollNo });
  if (allSems.length === 0) {
    return { cgpa: 0, totalCreditsEarned: 0, semestersCount: 0, backlogs: [], semesterHistory: [] };
  }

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
      total: s.total,
      maxTotal: (s.subjects || []).length * 100,
      percentage: s.percentage,
      credits: semCredits,
      sgpa: s.sgpa,
      status: s.status,
      graceApplied: Boolean(s.graceApplied)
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
  return {
    cgpa,
    totalCreditsEarned: Number(totalCr.toFixed(1)),
    semestersCount: allSems.length,
    backlogs,
    semesterHistory
  };
}

// --- NOTICE BOARD, THEME & AUDIT LOG ROUTES ---
app.get('/api/notice', async (req, res) => {
  try {
    const config = await getAdminCredentials();
    res.json({ notice: config.notice || '' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/notice', requireAdmin, async (req, res) => {
  try {
    const { notice } = req.body;
    const config = await getAdminCredentials();
    config.notice = String(notice || '').trim();
    await config.save();
    await logAudit(req.admin.adminId, 'UPDATE_NOTICE', 'Notice Board', config.notice.slice(0, 60));
    res.json({ message: 'Examination Notice Board updated live!', notice: config.notice });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/theme', async (req, res) => {
  try {
    const config = await getAdminCredentials();
    res.json({ theme: config.theme || 'light' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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

app.get('/api/admin/audit-logs', requireAdmin, async (req, res) => {
  try {
    const logs = await AuditLog.find({}).sort({ timestamp: -1 }).limit(60);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- AUTHENTICATION & PASSWORD MANAGEMENT ---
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
        await logAudit(admin.adminId, 'ADMIN_LOGIN', 'Admin Portal', 'Authenticated via JWT');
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
    await logAudit(admin.adminId, 'CHANGE_ADMIN_CREDENTIALS', admin.adminId, 'Updated hashed password');
    res.json({
      message: 'Admin credentials hashed & saved permanently in MongoDB!',
      adminId: admin.adminId,
      token: newToken
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/student/change-password', requireStudent, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const rollNo = req.student.rollNo;

    const records = await Student.find({ rollNo });
    if (records.length === 0) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    const validOld = records.some((r) => verifyPassword(currentPassword, r.password));
    if (!validOld) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    if (!newPassword || newPassword.trim().length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters' });
    }

    const hashed = hashPassword(newPassword.trim());
    await Student.updateMany({ rollNo }, { $set: { password: hashed } });
    await logAudit(rollNo, 'STUDENT_PASSWORD_CHANGE', rollNo, 'Student updated self-service password');

    res.json({ message: 'Your student password has been updated securely!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- GRACE MARKS & MODERATION RULE ENGINE (MAKAUT 1-3 Marks Rule) ---
app.post('/api/admin/apply-grace', requireAdmin, async (req, res) => {
  try {
    const { rollNo, semester, maxGrace = 3 } = req.body;
    const targetRoll = String(rollNo || '').trim();
    const doc = await Student.findOne({ rollNo: targetRoll, semester });
    if (!doc) {
      return res.status(404).json({ error: `Record for ${targetRoll} (${semester}) not found` });
    }

    const newInternal = [...doc.internalMarks];
    const newEndSem = [...doc.endSemMarks];
    let graceUsed = 0;
    const gracedSubjects = [];

    for (let i = 0; i < doc.subjects.length; i++) {
      const totalSub = newInternal[i] + newEndSem[i];
      const deficit = 40 - totalSub;
      if (deficit > 0 && deficit <= Number(maxGrace)) {
        const sub = doc.subjects[i];
        const maxEse = sub.type === 'lab' ? 60 : 70;
        if (newEndSem[i] + deficit <= maxEse) {
          newEndSem[i] += deficit;
        } else {
          newInternal[i] += deficit;
        }
        graceUsed += deficit;
        gracedSubjects.push(`${sub.code} (+${deficit})`);
      }
    }

    if (graceUsed === 0) {
      return res.status(400).json({
        error: `No borderline subjects (37–39 marks) eligible for ≤${maxGrace} grace marks in ${semester}.`
      });
    }

    const computed = await executeCpp([
      'calc',
      targetRoll,
      doc.name,
      newInternal.join(','),
      newEndSem.join(','),
      doc.credits.join(',')
    ]);

    doc.internalMarks = newInternal;
    doc.endSemMarks = newEndSem;
    doc.total = computed.total;
    doc.percentage = computed.percentage;
    doc.sgpa = computed.sgpa;
    doc.grade = computed.grade;
    doc.status = computed.status.startsWith('PASS') ? 'PASS (Grace)' : computed.status;
    doc.graceApplied = true;
    await doc.save();

    await logAudit(
      req.admin.adminId,
      'APPLY_GRACE_MARKS',
      `${targetRoll} (${semester})`,
      `Awarded +${graceUsed} marks in ${gracedSubjects.join(', ')} -> SGPA ${computed.sgpa}`
    );

    res.json({
      message: `Grace Moderation Applied (${gracedSubjects.join(', ')}) — New SGPA: ${computed.sgpa} (${doc.status})`,
      student: doc
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RE-EVALUATION / SCRUTINY WORKFLOW ROUTES ---
app.post('/api/scrutiny', requireStudent, async (req, res) => {
  try {
    const { semester, subjectCode, subjectName, currentMarks, reason } = req.body;
    const rollNo = req.student.rollNo;

    const studentDoc = await Student.findOne({ rollNo, semester });
    if (!studentDoc) {
      return res.status(404).json({ error: 'Semester record not found' });
    }

    const existingReq = await ScrutinyRequest.findOne({
      rollNo,
      semester,
      subjectCode,
      status: 'Pending'
    });
    if (existingReq) {
      return res.status(400).json({ error: `A Pending scrutiny request already exists for ${subjectCode}` });
    }

    const created = await ScrutinyRequest.create({
      rollNo,
      studentName: studentDoc.name,
      semester,
      subjectCode,
      subjectName,
      currentMarks: Number(currentMarks),
      reason: String(reason || '').trim()
    });

    await logAudit(rollNo, 'SUBMIT_SCRUTINY', `${subjectCode} (${semester})`, reason);

    res.status(201).json({
      message: `Re-evaluation request submitted for ${subjectCode} (${subjectName})`,
      request: created
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/student/scrutiny', requireStudent, async (req, res) => {
  try {
    const list = await ScrutinyRequest.find({ rollNo: req.student.rollNo }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/scrutiny', requireAdmin, async (req, res) => {
  try {
    const list = await ScrutinyRequest.find({}).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/scrutiny/:id', requireAdmin, async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const updated = await ScrutinyRequest.findByIdAndUpdate(
      req.params.id,
      { status, adminNote: String(adminNote || '').trim() },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Request not found' });

    await logAudit(
      req.admin.adminId,
      `SCRUTINY_${status.toUpperCase()}`,
      `${updated.rollNo} - ${updated.subjectCode}`,
      adminNote || ''
    );
    res.json({ message: `Scrutiny request marked as ${status}`, request: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- STUDENT RESULTS CRUD & BULK ROUTES ---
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
    await logAudit(req.admin.adminId, 'PUBLISH_RESULT', `${cleanRoll} (${semester})`, `SGPA: ${computed.sgpa}, CGPA: ${summary.cgpa}`);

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

    await logAudit(req.admin.adminId, 'BULK_CSV_UPLOAD', `${inserted} Records`, `Skipped: ${skipped}`);

    res.json({
      message: `Bulk Publish Complete: ${inserted} added via C++ Engine, ${skipped} skipped.`,
      inserted,
      skipped
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/students', async (req, res) => {
  try {
    const rows = await Student.find({});
    if (rows.length === 0) return res.json([]);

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

    const uniqueRolls = [...new Set(rows.map((r) => r.rollNo))];
    const summaryMap = new Map();
    for (const rNo of uniqueRolls) {
      summaryMap.set(rNo, await computeAcademicSummary(rNo));
    }

    const enriched = cppSorted.map((item) => {
      const prof = profileMap.get(item.rollNo) || {};
      const realRoll = prof.rollNo || item.rollNo.split('__')[0];
      const summary = summaryMap.get(realRoll) || { cgpa: item.sgpa, totalCreditsEarned: 0, semestersCount: 1, backlogs: [], semesterHistory: [] };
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
        status: prof.status || item.status,
        graceApplied: Boolean(prof.graceApplied),
        ...summary
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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
      status: chosenDoc.status || result.status,
      graceApplied: Boolean(chosenDoc.graceApplied),
      ...summary
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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
    existing.graceApplied = false;

    await existing.save();
    const summary = await computeAcademicSummary(targetRoll);
    await logAudit(req.admin.adminId, 'EDIT_MARKS', `${targetRoll} (${semester})`, `Updated SGPA: ${computed.sgpa}`);

    res.json({
      message: `Updated ${semester} (SGPA ${computed.sgpa}) & CGPA (${summary.cgpa})!`,
      student: { ...existing.toObject(), ...summary }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/students/:rollNo', requireAdmin, async (req, res) => {
  try {
    const targetRoll = req.params.rollNo.trim();
    const query = { rollNo: targetRoll };
    if (req.query.semester) query.semester = req.query.semester;
    await Student.deleteOne(query);
    await logAudit(req.admin.adminId, 'DELETE_RECORD', `${targetRoll} (${req.query.semester || 'All'})`, 'Removed record');
    res.json({ message: 'Deleted from MongoDB' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Official College Result Server running on port ${PORT}`));