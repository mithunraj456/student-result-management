import { useState, useEffect } from 'react';
import './App.css';

const BASE_URL = 'https://student-result-management-egwj.onrender.com';
const API_URL = `${BASE_URL}/api/students`;
const LOGIN_URL = `${BASE_URL}/api/login`;
const CHANGE_PASS_URL = `${BASE_URL}/api/admin/change-password`;

const MAKAUT_CURRICULUM = {
  '1st Year': {
    '1st Semester': [
      { code: 'BSPH101', name: 'Physics-I', credits: 4.0 },
      { code: 'BSM101', name: 'Mathematics-I', credits: 4.0 },
      { code: 'ESEE101', name: 'Basic Electrical Engineering', credits: 4.0 },
      { code: 'BSPH191', name: 'Physics-I Laboratory', credits: 1.5 },
      { code: 'ESME191', name: 'Engineering Graphics & Design', credits: 3.0 }
    ],
    '2nd Semester': [
      { code: 'BSM201', name: 'Mathematics-II', credits: 4.0 },
      { code: 'BSCH201', name: 'Chemistry-I', credits: 4.0 },
      { code: 'HMHU201', name: 'English Communication', credits: 2.0 },
      { code: 'ESCS201', name: 'Programming for Problem Solving (C)', credits: 3.0 },
      { code: 'BSCM201', name: 'Chemistry-I Laboratory', credits: 1.5 }
    ]
  },
  '2nd Year': {
    '3rd Semester': [
      { code: 'ESC301', name: 'Analog & Digital Electronics', credits: 3.0 },
      { code: 'PCC-CS301', name: 'Data Structures & Algorithms', credits: 3.0 },
      { code: 'PCC-CS302', name: 'Computer Organization', credits: 3.0 },
      { code: 'BSC301', name: 'Mathematics-III (Differential Calculus)', credits: 2.0 },
      { code: 'HSMC301', name: 'Economics for Engineers', credits: 3.0 }
    ],
    '4th Semester': [
      { code: 'PCC-CS401', name: 'Discrete Mathematics', credits: 4.0 },
      { code: 'PCC-CS402', name: 'Computer Architecture', credits: 3.0 },
      { code: 'PCC-CS403', name: 'Formal Language & Automata Theory', credits: 3.0 },
      { code: 'PCC-CS404', name: 'Design & Analysis of Algorithms', credits: 3.0 },
      { code: 'MC401', name: 'Environmental Sciences', credits: 2.0 }
    ]
  },
  '3rd Year': {
    '5th Semester': [
      { code: 'ESC501', name: 'Software Engineering', credits: 3.0 },
      { code: 'PCC-CS501', name: 'Compiler Design', credits: 3.0 },
      { code: 'PCC-CS502', name: 'Operating Systems', credits: 3.0 },
      { code: 'PCC-CS503', name: 'Object Oriented Programming', credits: 3.0 },
      { code: 'PEC-IT501B', name: 'Artificial Intelligence (Elective-I)', credits: 3.0 }
    ],
    '6th Semester': [
      { code: 'PCC-CS601', name: 'Database Management Systems', credits: 3.0 },
      { code: 'PCC-CS602', name: 'Computer Networks', credits: 3.0 },
      { code: 'PEC-IT601D', name: 'Image Processing (Elective-II)', credits: 3.0 },
      { code: 'PEC-IT602B', name: 'Data Warehousing & Mining (Elective-III)', credits: 3.0 },
      { code: 'OEC-IT601A', name: 'Numerical Methods (Open Elective-I)', credits: 3.0 }
    ]
  },
  '4th Year': {
    '7th Semester': [
      { code: 'PEC-CS701B', name: 'Cloud Computing (Elective-IV)', credits: 3.0 },
      { code: 'PEC-CS702E', name: 'Machine Learning (Elective-V)', credits: 3.0 },
      { code: 'OEC-CS701A', name: 'Cyber Security (Open Elective-II)', credits: 3.0 },
      { code: 'HSMC701', name: 'Project Management & Entrepreneurship', credits: 2.0 },
      { code: 'PROJ-CS781', name: 'Major Project-I', credits: 4.0 }
    ],
    '8th Semester': [
      { code: 'PEC-CS801D', name: 'Cryptography & Network Security', credits: 3.0 },
      { code: 'OEC-CS801B', name: 'Internet of Things (IoT)', credits: 3.0 },
      { code: 'OEC-CS802A', name: 'Big Data Analytics', credits: 3.0 },
      { code: 'PROJ-CS881', name: 'Major Project-II', credits: 6.0 },
      { code: 'CV-CS882', name: 'Comprehensive Viva-Voce', credits: 1.0 }
    ]
  }
};

const ALL_MAKAUT_SUBJECTS = Object.values(MAKAUT_CURRICULUM).flatMap((sems) =>
  Object.values(sems).flat()
);

export default function App() {
  const [auth, setAuth] = useState(() => {
    const saved = sessionStorage.getItem('srm_auth');
    return saved ? JSON.parse(saved) : null;
  });
  const [loginRole, setLoginRole] = useState('student');
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Admin Change Password Modal States
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [currentAdminPass, setCurrentAdminPass] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [passChangeMsg, setPassChangeMsg] = useState('');

  // Student Portal Data
  const [myRecord, setMyRecord] = useState(null);

  // Admin Portal States
  const [students, setStudents] = useState([]);
  const [rollNo, setRollNo] = useState('');
  const [regNo, setRegNo] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [session, setSession] = useState('2025-26');
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [collegeName, setCollegeName] = useState('Budge Budge Institute of Technology (BBIT)');
  const [universityName, setUniversityName] = useState('Maulana Abul Kalam Azad University of Technology (MAKAUT)');
  const [selectedYear, setSelectedYear] = useState('1st Year');
  const [selectedSem, setSelectedSem] = useState('2nd Semester');
  const [chosenSubjects, setChosenSubjects] = useState(MAKAUT_CURRICULUM['1st Year']['2nd Semester']);
  const [photo, setPhoto] = useState('');
  const [caMarks, setCaMarks] = useState(['', '', '', '', '']);
  const [eseMarks, setEseMarks] = useState(['', '', '', '', '']);
  const [searchRoll, setSearchRoll] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [log, setLog] = useState('C++17 Examination Engine • Admin & Student Portal Active');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch(LOGIN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: loginRole,
          userId: loginId.trim(),
          password: loginPass
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setLoginError(data.error || 'Login failed');
      } else {
        setAuth(data);
        sessionStorage.setItem('srm_auth', JSON.stringify(data));
        setLoginId('');
        setLoginPass('');
      }
    } catch {
      setLoginError('Server waking up or offline — please wait 15s and try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setAuth(null);
    setMyRecord(null);
    setSelectedStudent(null);
    sessionStorage.removeItem('srm_auth');
  };

  const handleAdminPasswordChange = async (e) => {
    e.preventDefault();
    setPassChangeMsg('');
    try {
      const res = await fetch(CHANGE_PASS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currentAdminPass,
          newAdminId: newAdminId.trim(),
          newPassword: newAdminPass
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setPassChangeMsg(`❌ ${data.error}`);
      } else {
        setPassChangeMsg(`✅ ${data.message}`);
        setCurrentAdminPass('');
        setNewAdminId('');
        setNewAdminPass('');
        setTimeout(() => {
          setShowChangePassModal(false);
          setPassChangeMsg('');
        }, 1500);
      }
    } catch {
      setPassChangeMsg('❌ Error connecting to server');
    }
  };

  const fetchStudents = async (sortRank = false) => {
    try {
      const res = await fetch(`${API_URL}${sortRank ? '?sort=rank' : ''}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
      setLog(
        sortRank
          ? `C++ Merge Sort executed in O(n log n) — Ranked ${data.length} candidates by SGPA`
          : `Synchronized ${data.length} verified university records from MongoDB`
      );
    } catch {
      setLog('Alert: Backend server connection error');
    }
  };

  const fetchMyResult = async (studentRoll) => {
    try {
      const res = await fetch(`${API_URL}/${studentRoll}`);
      const data = await res.json();
      if (!data.error) setMyRecord(data);
    } catch {
      console.error('Error loading student grade card');
    }
  };

  useEffect(() => {
    if (!auth) return;
    if (auth.role === 'admin') {
      fetchStudents();
    } else if (auth.role === 'student') {
      fetchMyResult(auth.rollNo);
    }
  }, [auth]);

  // --- LOGIN SCREEN ---
  if (!auth) {
    return (
      <div className="luxury-wrapper" style={{ maxWidth: '500px', margin: '60px auto' }}>
        <div className="luxury-panel" style={{ padding: '32px' }}>
          <div className="header-identity" style={{ marginBottom: '22px' }}>
            <div className="gold-letter-badge">SR</div>
            <div>
              <h1 style={{ fontSize: '1.45rem', color: '#f8fafc', margin: 0 }}>
                Student Result Portal
              </h1>
              <p className="sub-institution" style={{ marginTop: '4px' }}>
                MAKAUT B.TECH (CSE) • BBIT EXAMINATION CELL
              </p>
            </div>
          </div>

          <div className="row-2" style={{ marginBottom: '22px' }}>
            <button
              type="button"
              className={loginRole === 'student' ? 'btn-solid-gold' : 'btn-outline-gold'}
              onClick={() => { setLoginRole('student'); setLoginError(''); }}
            >
              🎓 Student Login
            </button>
            <button
              type="button"
              className={loginRole === 'admin' ? 'btn-solid-gold' : 'btn-outline-gold'}
              onClick={() => { setLoginRole('admin'); setLoginError(''); }}
            >
              🛡️ Admin Login
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <div className="field-box">
              <label>{loginRole === 'admin' ? 'ADMIN USER ID' : 'UNIVERSITY ROLL NUMBER (USER ID)'}</label>
              <input
                type="text"
                placeholder={loginRole === 'admin' ? 'admin' : '27600125019'}
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
              />
            </div>

            <div className="field-box">
              <label>PASSWORD</label>
              <div className="password-input-wrap">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-pass-btn"
                  onClick={() => setShowPass(!showPass)}
                  title={showPass ? 'Hide Password' : 'Show Password'}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {loginError && (
              <div style={{ color: '#ff6b6b', fontSize: '0.85rem', marginBottom: '12px' }}>
                ⚠️ {loginError}
              </div>
            )}

            <button type="submit" className="btn-gold-submit" disabled={loginLoading}>
              {loginLoading
                ? 'Authenticating...'
                : loginRole === 'admin'
                ? 'Sign In as Examination Admin'
                : 'View My Official Result'}
            </button>
          </form>

          <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '14px', textAlign: 'center' }}>
            {loginRole === 'admin'
              ? 'Admin has full control to publish, rank, and manage all student records.'
              : 'Students can log in using their University Roll No. & assigned Password (default: Registration No.).'}
          </p>
        </div>
      </div>
    );
  }

  // --- STUDENT USER VIEW (READ-ONLY GRADE CARD) ---
  if (auth.role === 'student') {
    return (
      <div className="luxury-wrapper">
        <header className="framed-header no-print">
          <div className="header-identity">
            <div className="gold-letter-badge">SR</div>
            <div>
              <h1>Candidate Result Dashboard</h1>
              <p className="sub-institution">WELCOME, {auth.name.toUpperCase()} • ROLL NO: {auth.rollNo}</p>
            </div>
          </div>
          <div className="header-pills">
            <span className="gold-pill">
              <span className="green-dot"></span>
              Student Portal (Read-Only)
            </span>
            <button onClick={handleLogout} className="btn-outline-gold">
              Logout
            </button>
          </div>
        </header>

        {!myRecord ? (
          <div className="luxury-panel" style={{ textAlign: 'center', padding: '40px' }}>
            Loading your verified grade card...
          </div>
        ) : (
          <div className="grade-modal official-wide" style={{ margin: '20px auto', position: 'static' }}>
            <div className="gold-double-border">
              <div className="modal-head">
                <div className="modal-univ">{myRecord.universityName}</div>
                <div className="modal-col">{myRecord.collegeName}</div>
                <div className="modal-ribbon">
                  PROVISIONAL GRADE CARD • B.TECH IN COMPUTER SCIENCE &amp; ENGINEERING
                </div>
              </div>

              <div className="modal-bio">
                <div className="bio-lines">
                  <div><span>NAME OF CANDIDATE:</span> <strong>{myRecord.name.toUpperCase()}</strong></div>
                  <div><span>UNIVERSITY ROLL NO.:</span> <strong className="mono">{myRecord.rollNo}</strong></div>
                  <div><span>REGISTRATION NO.:</span> <strong className="mono">{myRecord.regNo || '—'}</strong></div>
                  <div><span>YEAR &amp; SEMESTER:</span> <strong>{myRecord.year} — {myRecord.semester} ({myRecord.session})</strong></div>
                  <div><span>FATHER&apos;S NAME:</span> <strong>{myRecord.fatherName || '—'}</strong></div>
                  <div><span>MOTHER&apos;S NAME:</span> <strong>{myRecord.motherName || '—'}</strong></div>
                </div>
                {myRecord.photo && (
                  <img src={myRecord.photo} alt="Candidate" className="modal-photo" />
                )}
              </div>

              <table className="modal-table">
                <thead>
                  <tr>
                    <th>PAPER CODE</th>
                    <th>SUBJECT TITLE</th>
                    <th>CA (30)</th>
                    <th>ESE (70)</th>
                    <th>TOTAL (100)</th>
                    <th>GRADE</th>
                    <th>POINTS</th>
                    <th>CREDIT</th>
                    <th>CR. PTS</th>
                  </tr>
                </thead>
                <tbody>
                  {(myRecord.subjects && myRecord.subjects.length === 5
                    ? myRecord.subjects
                    : MAKAUT_CURRICULUM['1st Year']['2nd Semester']
                  ).map((sub, i) => (
                    <tr key={sub.code + i}>
                      <td className="mono">{sub.code}</td>
                      <td>{sub.name}</td>
                      <td className="mono">{myRecord.internalMarks ? myRecord.internalMarks[i] : '—'}</td>
                      <td className="mono">{myRecord.endSemMarks ? myRecord.endSemMarks[i] : '—'}</td>
                      <td className="mono"><strong>{myRecord.marks[i]}</strong></td>
                      <td><strong>{myRecord.subGrades ? myRecord.subGrades[i] : '—'}</strong></td>
                      <td className="mono">{myRecord.gradePoints ? myRecord.gradePoints[i] : '—'}</td>
                      <td className="mono">{Number(sub.credits || 3).toFixed(1)}</td>
                      <td className="mono">
                        {myRecord.creditPoints ? Number(myRecord.creditPoints[i]).toFixed(1) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="modal-stats">
                <div>
                  <span>TOTAL CREDITS</span>
                  <strong className="mono">{Number(myRecord.totalCredits || 0).toFixed(1)}</strong>
                </div>
                <div>
                  <span>CREDIT POINTS</span>
                  <strong className="mono">{Number(myRecord.totalCreditPoints || 0).toFixed(1)}</strong>
                </div>
                <div>
                  <span>SGPA (10-SCALE)</span>
                  <strong className="mono gold-sgpa">{Number(myRecord.sgpa || 0).toFixed(2)}</strong>
                </div>
                <div>
                  <span>RESULT STATUS</span>
                  <strong className={myRecord.status && myRecord.status.startsWith('PASS') ? 'pass-c' : 'fail-c'}>
                    {myRecord.status}
                  </strong>
                </div>
              </div>

              <div className="sign-footer">
                <div>
                  <div className="sign-rule"></div>
                  <span>Student Signature</span>
                </div>
                <div className="grade-legend">
                  O: 90-100 (10) | E: 80-89 (9) | A: 70-79 (8) | B: 60-69 (7) | C: 50-59 (6) | D: 40-49 (5) | F: &lt;40 (2)
                </div>
                <div>
                  <div className="sign-rule"></div>
                  <span>Controller of Examinations</span>
                </div>
              </div>

              <div className="modal-footer-btns no-print">
                <button className="btn-solid-gold" onClick={() => window.print()}>
                  🖨️ Print Official Grade Card
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- ADMIN FULL CONTROL VIEW ---
  const handleYearChange = (newYear) => {
    setSelectedYear(newYear);
    const firstSem = Object.keys(MAKAUT_CURRICULUM[newYear])[0];
    setSelectedSem(firstSem);
    setChosenSubjects(MAKAUT_CURRICULUM[newYear][firstSem]);
    setCaMarks(['', '', '', '', '']);
    setEseMarks(['', '', '', '', '']);
  };

  const handleSemChange = (newSem) => {
    setSelectedSem(newSem);
    setChosenSubjects(MAKAUT_CURRICULUM[selectedYear][newSem]);
    setCaMarks(['', '', '', '', '']);
    setEseMarks(['', '', '', '', '']);
  };

  const handleSubjectChoice = (index, code) => {
    const found = ALL_MAKAUT_SUBJECTS.find((s) => s.code === code);
    if (!found) return;
    const updated = [...chosenSubjects];
    updated[index] = found;
    setChosenSubjects(updated);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCaChange = (index, val) => {
    const updated = [...caMarks];
    updated[index] = val;
    setCaMarks(updated);
  };

  const handleEseChange = (index, val) => {
    const updated = [...eseMarks];
    updated[index] = val;
    setEseMarks(updated);
  };

  const fillSampleCandidate = () => {
    setRollNo('27600125019');
    setRegNo('252760110110');
    setStudentPassword('mithun123');
    setSession('2025-26');
    setName('Mithun Mukhiya');
    setFatherName('Ram Prasad Mukhiya');
    setMotherName('Sunita Devi');
    setCollegeName('Budge Budge Institute of Technology (BBIT)');
    setUniversityName('Maulana Abul Kalam Azad University of Technology (MAKAUT)');
    setSelectedYear('1st Year');
    setSelectedSem('2nd Semester');
    setChosenSubjects(MAKAUT_CURRICULUM['1st Year']['2nd Semester']);
    setCaMarks(['27', '28', '26', '29', '28']);
    setEseMarks(['61', '63', '60', '65', '64']);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rollNo: rollNo.trim(),
        regNo: regNo.trim(),
        password: studentPassword.trim() || regNo.trim(),
        session: session.trim(),
        name: name.trim(),
        fatherName: fatherName.trim(),
        motherName: motherName.trim(),
        collegeName: collegeName.trim(),
        universityName: universityName.trim(),
        year: selectedYear,
        semester: selectedSem,
        subjects: chosenSubjects,
        photo,
        internalMarks: caMarks.map(Number),
        endSemMarks: eseMarks.map(Number)
      })
    });
    const data = await res.json();
    if (data.error) {
      alert(data.error);
      setLog(`C++ Validation Alert: ${data.error}`);
    } else {
      setLog(`Published SGPA ${Number(data.student.sgpa).toFixed(2)} for ${data.student.name} (Student Login ID: ${data.student.rollNo})`);
      setRollNo('');
      setRegNo('');
      setStudentPassword('');
      setName('');
      setFatherName('');
      setMotherName('');
      setPhoto('');
      setCaMarks(['', '', '', '', '']);
      setEseMarks(['', '', '', '', '']);
      fetchStudents();
    }
  };

  const handleSearch = async () => {
    if (!searchRoll.trim()) return fetchStudents();
    const res = await fetch(`${API_URL}/${searchRoll.trim()}`);
    const data = await res.json();
    if (data.error) {
      alert(data.error);
      setLog(`C++ Linear Search: Roll No ${searchRoll} not found`);
    } else {
      setStudents([data]);
      setLog(`C++ Linear Search located ${data.name} (${data.rollNo})`);
    }
  };

  const handleDelete = async (roll) => {
    if (!window.confirm(`Permanently remove record for Roll No ${roll}?`)) return;
    await fetch(`${API_URL}/${roll}`, { method: 'DELETE' });
    setLog(`Removed record for Roll No ${roll}`);
    fetchStudents();
  };

  const totalCount = students.length;
  const passCount = students.filter((s) => s.status && s.status.startsWith('PASS')).length;
  const passRate = totalCount ? ((passCount / totalCount) * 100).toFixed(2) : '0.00';
  const topSgpa = totalCount ? Math.max(...students.map((s) => Number(s.sgpa || 0))).toFixed(2) : '0.00';
  const avgSgpa = totalCount
    ? (students.reduce((acc, s) => acc + Number(s.sgpa || 0), 0) / totalCount).toFixed(2)
    : '0.00';

  return (
    <div className="luxury-wrapper">
      <header className="framed-header">
        <div className="header-identity">
          <div className="gold-letter-badge">SR</div>
          <div>
            <h1>Student Result Management (Admin)</h1>
            <p className="sub-institution">MAKAUT B.TECH (CSE) • BUDGE BUDGE INSTITUTE OF TECHNOLOGY</p>
          </div>
        </div>

        <div className="header-pills">
          <span className="gold-pill">
            <span className="green-dot"></span>
            Admin Full Control
          </span>
          <button
            onClick={() => { setShowChangePassModal(true); setPassChangeMsg(''); }}
            className="btn-outline-gold"
          >
            🔑 Change Password
          </button>
          <button onClick={handleLogout} className="btn-outline-gold">
            Logout
          </button>
        </div>
      </header>

      <section className="kpi-row">
        <div className="gold-top-card">
          <span className="kpi-head">TOTAL REGISTERED CANDIDATES</span>
          <div className="kpi-num">{totalCount}</div>
          <span className="kpi-caption">Verified Examination Entries</span>
        </div>
        <div className="gold-top-card">
          <span className="kpi-head">OVERALL PASS RATE</span>
          <div className="kpi-num">{passRate}%</div>
          <span className="kpi-caption">{passCount} Clear Pass / {totalCount - passCount} XP Backlog</span>
        </div>
        <div className="gold-top-card">
          <span className="kpi-head">MERIT RANK #1 SGPA</span>
          <div className="kpi-num">{topSgpa}</div>
          <span className="kpi-caption">10-Point University Scale</span>
        </div>
        <div className="gold-top-card">
          <span className="kpi-head">COHORT MEAN SGPA</span>
          <div className="kpi-num">{avgSgpa}</div>
          <span className="kpi-caption">Batch Credit-Weighted Mean</span>
        </div>
      </section>

      <div className="telemetry-bar">
        <span className="tel-msg">⚡ {log}</span>
        <span className="tel-tag">Admin Session Active</span>
      </div>

      <div className="main-grid">
        <aside className="luxury-panel">
          <div className="panel-title-row">
            <div>
              <h2>Examination Marks Entry</h2>
              <p>Create Student Login &amp; enter CA (30) + ESE (70)</p>
            </div>
            <button type="button" className="btn-demo" onClick={fillSampleCandidate}>
              Auto-Fill Demo
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="photo-drop">
              <div className="photo-ring">
                {photo ? <img src={photo} alt="Candidate" /> : <span>📷</span>}
              </div>
              <div>
                <label className="btn-gold-upload">
                  {photo ? 'Change Candidate Photo' : 'Upload Photo-ID'}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
                </label>
                <div className="photo-hint">Passport JPG/PNG for Grade Card</div>
              </div>
            </div>

            <div className="row-2">
              <div className="field-box">
                <label>UNIVERSITY ROLL NO. (STUDENT ID)</label>
                <input
                  type="text"
                  placeholder="27600125019"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  required
                />
              </div>
              <div className="field-box">
                <label>REGISTRATION NO.</label>
                <input
                  type="text"
                  placeholder="252760110110"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="row-2">
              <div className="field-box">
                <label>STUDENT LOGIN PASSWORD</label>
                <input
                  type="text"
                  placeholder="Default: Reg No. if left blank"
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                />
              </div>
              <div className="field-box">
                <label>ACADEMIC SESSION</label>
                <input
                  type="text"
                  placeholder="2025-26"
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field-box">
              <label>CANDIDATE FULL NAME</label>
              <input
                type="text"
                placeholder="Mithun Mukhiya"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="row-2">
              <div className="field-box">
                <label>FATHER&apos;S NAME</label>
                <input
                  type="text"
                  placeholder="Ram Prasad Mukhiya"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  required
                />
              </div>
              <div className="field-box">
                <label>MOTHER&apos;S NAME</label>
                <input
                  type="text"
                  placeholder="Sunita Devi"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="row-2">
              <div className="field-box">
                <label>B.TECH ACADEMIC YEAR</label>
                <select
                  value={selectedYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className="luxury-select"
                >
                  {Object.keys(MAKAUT_CURRICULUM).map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>
              <div className="field-box">
                <label>SEMESTER</label>
                <select
                  value={selectedSem}
                  onChange={(e) => handleSemChange(e.target.value)}
                  className="luxury-select"
                >
                  {Object.keys(MAKAUT_CURRICULUM[selectedYear]).map((sem) => (
                    <option key={sem} value={sem}>{sem}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-box">
              <label>COLLEGE / INSTITUTE NAME</label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                required
              />
            </div>

            <div className="field-box">
              <label>AFFILIATED UNIVERSITY</label>
              <input
                type="text"
                value={universityName}
                onChange={(e) => setUniversityName(e.target.value)}
                required
              />
            </div>

            <div className="section-sep">SUBJECTS • CA (MAX 30) + ESE (MAX 70)</div>
            <div className="marks-container">
              {chosenSubjects.map((sub, i) => (
                <div className="mark-line-college" key={i}>
                  <div className="sub-select-row">
                    <select
                      className="subject-picker"
                      value={sub.code}
                      onChange={(e) => handleSubjectChoice(i, e.target.value)}
                    >
                      {ALL_MAKAUT_SUBJECTS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.code} — {opt.name} ({opt.credits} Cr)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="dual-marks-inputs">
                    <input
                      type="number"
                      min="0"
                      max="30"
                      placeholder="CA (30)"
                      value={caMarks[i]}
                      onChange={(e) => handleCaChange(i, e.target.value)}
                      required
                    />
                    <input
                      type="number"
                      min="0"
                      max="70"
                      placeholder="ESE (70)"
                      value={eseMarks[i]}
                      onChange={(e) => handleEseChange(i, e.target.value)}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" className="btn-gold-submit">
              Compute SGPA via C++ &amp; Publish Result
            </button>
          </form>
        </aside>

        <main className="luxury-panel">
          <div className="toolbar-row">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by University Roll Number..."
                value={searchRoll}
                onChange={(e) => setSearchRoll(e.target.value)}
              />
              <button onClick={handleSearch} className="btn-outline-gold">Search</button>
            </div>
            <div className="btn-cluster">
              <button onClick={() => fetchStudents(false)} className="btn-outline-gold">All Records</button>
              <button onClick={() => fetchStudents(true)} className="btn-solid-gold">
                🏆 Merit List (Sort by SGPA)
              </button>
            </div>
          </div>

          <div className="table-scroll">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>CANDIDATE &amp; REG NO</th>
                  <th>BATCH &amp; INSTITUTION</th>
                  <th>TOTAL / %</th>
                  <th>SGPA</th>
                  <th>STATUS</th>
                  <th style={{ textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-ledger">
                      No published results yet. Enter CA (30) + ESE (70) marks on the left panel.
                    </td>
                  </tr>
                ) : (
                  students.map((s, idx) => (
                    <tr key={s.rollNo}>
                      <td>
                        <span className={`rank-tag ${idx === 0 ? 'first' : ''}`}>#{idx + 1}</span>
                      </td>
                      <td>
                        <div className="cand-cell">
                          {s.photo ? (
                            <img src={s.photo} alt={s.name} className="cand-img" />
                          ) : (
                            <div className="cand-monogram">{s.name.charAt(0).toUpperCase()}</div>
                          )}
                          <div>
                            <div className="cand-name">{s.name}</div>
                            <div className="cand-roll">Roll: {s.rollNo}</div>
                            <div className="cand-roll">Reg: {s.regNo || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="sem-badge-inline">
                          B.Tech CSE • {s.year} ({s.semester}) • {s.session}
                        </div>
                        <div className="parents-txt">
                          <strong>F:</strong> {s.fatherName || '—'} &nbsp;|&nbsp; <strong>M:</strong> {s.motherName || '—'}
                        </div>
                        <div className="college-txt">{s.collegeName || '—'}</div>
                      </td>
                      <td>
                        <div className="mono-total">{s.total}/500</div>
                        <div className="mono-pct">{Number(s.percentage).toFixed(2)}%</div>
                      </td>
                      <td>
                        <span className="sgpa-pill">{Number(s.sgpa || 0).toFixed(2)}</span>
                      </td>
                      <td>
                        <span className={`status-tag ${s.status && s.status.startsWith('PASS') ? 'pass' : 'fail'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button className="btn-card-view" onClick={() => setSelectedStudent(s)}>
                          Grade Card
                        </button>
                        <button className="btn-del-row" onClick={() => handleDelete(s.rollNo)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* Admin Change Password Modal */}
      {showChangePassModal && (
        <div className="modal-overlay" onClick={() => setShowChangePassModal(false)}>
          <div
            className="luxury-panel"
            style={{ maxWidth: '420px', width: '90%', padding: '28px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: '6px' }}>🔑 Update Admin Credentials</h2>
            <p style={{ fontSize: '0.82rem', opacity: 0.75, marginBottom: '18px' }}>
              Changes save permanently in MongoDB Atlas.
            </p>
            <form onSubmit={handleAdminPasswordChange}>
              <div className="field-box">
                <label>CURRENT PASSWORD</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currentAdminPass}
                  onChange={(e) => setCurrentAdminPass(e.target.value)}
                  required
                />
              </div>
              <div className="field-box">
                <label>NEW ADMIN ID (OPTIONAL)</label>
                <input
                  type="text"
                  placeholder="Leave blank to keep current ID"
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                />
              </div>
              <div className="field-box">
                <label>NEW PASSWORD</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newAdminPass}
                  onChange={(e) => setNewAdminPass(e.target.value)}
                  required
                />
              </div>
              {passChangeMsg && (
                <div style={{ fontSize: '0.85rem', marginBottom: '12px', color: '#e5c158' }}>
                  {passChangeMsg}
                </div>
              )}
              <div className="row-2">
                <button type="submit" className="btn-solid-gold">
                  Save Password
                </button>
                <button
                  type="button"
                  className="btn-outline-gold"
                  onClick={() => setShowChangePassModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Provisional Grade Card Modal */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="grade-modal official-wide" onClick={(e) => e.stopPropagation()}>
            <div className="gold-double-border">
              <div className="modal-head">
                <div className="modal-univ">{selectedStudent.universityName}</div>
                <div className="modal-col">{selectedStudent.collegeName}</div>
                <div className="modal-ribbon">
                  PROVISIONAL GRADE CARD • B.TECH IN COMPUTER SCIENCE &amp; ENGINEERING
                </div>
              </div>

              <div className="modal-bio">
                <div className="bio-lines">
                  <div><span>NAME OF CANDIDATE:</span> <strong>{selectedStudent.name.toUpperCase()}</strong></div>
                  <div><span>UNIVERSITY ROLL NO.:</span> <strong className="mono">{selectedStudent.rollNo}</strong></div>
                  <div><span>REGISTRATION NO.:</span> <strong className="mono">{selectedStudent.regNo || '—'}</strong></div>
                  <div><span>YEAR &amp; SEMESTER:</span> <strong>{selectedStudent.year} — {selectedStudent.semester} ({selectedStudent.session})</strong></div>
                  <div><span>FATHER&apos;S NAME:</span> <strong>{selectedStudent.fatherName || '—'}</strong></div>
                  <div><span>MOTHER&apos;S NAME:</span> <strong>{selectedStudent.motherName || '—'}</strong></div>
                </div>
                {selectedStudent.photo && (
                  <img src={selectedStudent.photo} alt="Candidate" className="modal-photo" />
                )}
              </div>

              <table className="modal-table">
                <thead>
                  <tr>
                    <th>PAPER CODE</th>
                    <th>SUBJECT TITLE</th>
                    <th>CA (30)</th>
                    <th>ESE (70)</th>
                    <th>TOTAL (100)</th>
                    <th>GRADE</th>
                    <th>POINTS</th>
                    <th>CREDIT</th>
                    <th>CR. PTS</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedStudent.subjects && selectedStudent.subjects.length === 5
                    ? selectedStudent.subjects
                    : MAKAUT_CURRICULUM['1st Year']['2nd Semester']
                  ).map((sub, i) => (
                    <tr key={sub.code + i}>
                      <td className="mono">{sub.code}</td>
                      <td>{sub.name}</td>
                      <td className="mono">{selectedStudent.internalMarks ? selectedStudent.internalMarks[i] : '—'}</td>
                      <td className="mono">{selectedStudent.endSemMarks ? selectedStudent.endSemMarks[i] : '—'}</td>
                      <td className="mono"><strong>{selectedStudent.marks[i]}</strong></td>
                      <td><strong>{selectedStudent.subGrades ? selectedStudent.subGrades[i] : '—'}</strong></td>
                      <td className="mono">{selectedStudent.gradePoints ? selectedStudent.gradePoints[i] : '—'}</td>
                      <td className="mono">{Number(sub.credits || 3).toFixed(1)}</td>
                      <td className="mono">
                        {selectedStudent.creditPoints ? Number(selectedStudent.creditPoints[i]).toFixed(1) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="modal-stats">
                <div>
                  <span>TOTAL CREDITS</span>
                  <strong className="mono">{Number(selectedStudent.totalCredits || 0).toFixed(1)}</strong>
                </div>
                <div>
                  <span>CREDIT POINTS</span>
                  <strong className="mono">{Number(selectedStudent.totalCreditPoints || 0).toFixed(1)}</strong>
                </div>
                <div>
                  <span>SGPA (10-SCALE)</span>
                  <strong className="mono gold-sgpa">{Number(selectedStudent.sgpa || 0).toFixed(2)}</strong>
                </div>
                <div>
                  <span>RESULT STATUS</span>
                  <strong className={selectedStudent.status && selectedStudent.status.startsWith('PASS') ? 'pass-c' : 'fail-c'}>
                    {selectedStudent.status}
                  </strong>
                </div>
              </div>

              <div className="sign-footer">
                <div>
                  <div className="sign-rule"></div>
                  <span>Student Signature</span>
                </div>
                <div className="grade-legend">
                  O: 90-100 (10) | E: 80-89 (9) | A: 70-79 (8) | B: 60-69 (7) | C: 50-59 (6) | D: 40-49 (5) | F: &lt;40 (2)
                </div>
                <div>
                  <div className="sign-rule"></div>
                  <span>Controller of Examinations</span>
                </div>
              </div>

              <div className="modal-footer-btns no-print">
                <button className="btn-solid-gold" onClick={() => window.print()}>
                  🖨️ Print Official Grade Card
                </button>
                <button className="btn-outline-gold" onClick={() => setSelectedStudent(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}