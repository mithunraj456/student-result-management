const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const dbPath = path.join(__dirname, 'results_college_official.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    rollNo TEXT PRIMARY KEY,
    regNo TEXT NOT NULL,
    session TEXT NOT NULL,
    name TEXT NOT NULL,
    fatherName TEXT NOT NULL,
    motherName TEXT NOT NULL,
    collegeName TEXT NOT NULL,
    universityName TEXT NOT NULL,
    year TEXT NOT NULL,
    semester TEXT NOT NULL,
    subjectsJson TEXT NOT NULL,
    photo TEXT,
    caJson TEXT NOT NULL,
    eseJson TEXT NOT NULL,
    creditsJson TEXT NOT NULL,
    total INTEGER,
    percentage REAL,
    sgpa REAL,
    grade TEXT,
    status TEXT
  )
`);

const cppBinary = path.join(__dirname, 'cpp_engine', process.platform === 'win32' ? 'engine.exe' : 'engine');

function executeCpp(args, stdinData = '') {
    return new Promise((resolve, reject) => {
        const child = spawn(cppBinary, args);
        let stdout = '';
        let stderr = '';

        child.stdout.on('data', d => stdout += d.toString());
        child.stderr.on('data', d => stderr += d.toString());

        child.on('close', code => {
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

// 1. Add Student -> C++ calculates CA + ESE, Grade Points, Credit Points, SGPA
app.post('/api/students', async (req, res) => {
    try {
        const {
            rollNo, regNo, session, name, fatherName, motherName,
            collegeName, universityName, year, semester, subjects, photo,
            internalMarks, endSemMarks
        } = req.body;

        const exists = db.prepare('SELECT rollNo FROM students WHERE rollNo = ?').get(rollNo);
        if (exists) return res.status(400).json({ error: 'University Roll Number already exists' });

        const credits = subjects.map(s => s.credits || 3.0);
        const computed = await executeCpp([
            'calc',
            rollNo,
            name,
            internalMarks.join(','),
            endSemMarks.join(','),
            credits.join(',')
        ]);

        db.prepare(`
            INSERT INTO students (
                rollNo, regNo, session, name, fatherName, motherName,
                collegeName, universityName, year, semester, subjectsJson, photo,
                caJson, eseJson, creditsJson, total, percentage, sgpa, grade, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            computed.rollNo, regNo, session, computed.name,
            fatherName, motherName, collegeName, universityName,
            year, semester, JSON.stringify(subjects), photo || '',
            JSON.stringify(internalMarks), JSON.stringify(endSemMarks), JSON.stringify(credits),
            computed.total, computed.percentage, computed.sgpa, computed.grade, computed.status
        );

        res.status(201).json({
            message: 'Official result generated via C++ Engine',
            student: {
                ...computed,
                regNo, session, fatherName, motherName, collegeName, universityName,
                year, semester, subjects, photo: photo || ''
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Get All / Merit List (Sorted by SGPA via C++ Merge Sort)
app.get('/api/students', async (req, res) => {
    try {
        const rows = db.prepare('SELECT * FROM students').all();
        if (rows.length === 0) return res.json([]);

        const profileMap = new Map(rows.map(r => [r.rollNo, r]));
        const serialized = rows.map(r => {
            const ca = JSON.parse(r.caJson).join(',');
            const ese = JSON.parse(r.eseJson).join(',');
            const cr = JSON.parse(r.creditsJson).join(',');
            return `${r.rollNo}|${r.name}|${ca}|${ese}|${cr}`;
        }).join('\n');

        const args = req.query.sort === 'rank' ? ['list', 'rank'] : ['list'];
        const cppSorted = await executeCpp(args, serialized);

        const enriched = cppSorted.map(item => {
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
                subjects: prof.subjectsJson ? JSON.parse(prof.subjectsJson) : [],
                photo: prof.photo || ''
            };
        });

        res.json(enriched);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Search by Roll No
app.get('/api/students/:rollNo', async (req, res) => {
    try {
        const rows = db.prepare('SELECT * FROM students').all();
        const profileMap = new Map(rows.map(r => [r.rollNo, r]));
        const serialized = rows.map(r => {
            const ca = JSON.parse(r.caJson).join(',');
            const ese = JSON.parse(r.eseJson).join(',');
            const cr = JSON.parse(r.creditsJson).join(',');
            return `${r.rollNo}|${r.name}|${ca}|${ese}|${cr}`;
        }).join('\n');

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
            subjects: prof.subjectsJson ? JSON.parse(prof.subjectsJson) : [],
            photo: prof.photo || ''
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Delete
app.delete('/api/students/:rollNo', (req, res) => {
    db.prepare('DELETE FROM students WHERE rollNo = ?').run(req.params.rollNo);
    res.json({ message: 'Deleted' });
});

app.listen(5000, () => console.log('Official College Result Server running on http://localhost:5000'));