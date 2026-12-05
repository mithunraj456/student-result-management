import { useState, useEffect } from 'react';
import './App.css';

const BASE_URL = 'https://student-result-management-egwj.onrender.com';
const API_URL = `${BASE_URL}/api/students`;
const BULK_URL = `${BASE_URL}/api/students/bulk`;
const VERIFY_URL = `${BASE_URL}/api/verify`;
const LOGIN_URL = `${BASE_URL}/api/login`;
const CHANGE_PASS_URL = `${BASE_URL}/api/admin/change-password`;
const STUDENT_PASS_URL = `${BASE_URL}/api/student/change-password`;
const GRACE_URL = `${BASE_URL}/api/admin/apply-grace`;
const AUDIT_URL = `${BASE_URL}/api/admin/audit-logs`;
const SCRUTINY_URL = `${BASE_URL}/api/scrutiny`;
const STUDENT_SCRUTINY_URL = `${BASE_URL}/api/student/scrutiny`;
const ADMIN_SCRUTINY_URL = `${BASE_URL}/api/admin/scrutiny`;
const NOTICE_URL = `${BASE_URL}/api/notice`;
const ADMIN_NOTICE_URL = `${BASE_URL}/api/admin/notice`;
const THEME_URL = `${BASE_URL}/api/theme`;
const ADMIN_THEME_URL = `${BASE_URL}/api/admin/theme`;

const MAKAUT_CURRICULUM = {
  '1st Year': {
    '1st Semester': {
      theory: [
        { code: 'BSPH101', name: 'Physics-I', credits: 4.0, type: 'theory' },
        { code: 'BSM101', name: 'Mathematics-I', credits: 4.0, type: 'theory' },
        { code: 'ESEE101', name: 'Basic Electrical Engineering', credits: 4.0, type: 'theory' }
      ],
      lab: [
        { code: 'BSPH191', name: 'Physics-I Laboratory', credits: 1.5, type: 'lab' },
        { code: 'ESEE191', name: 'Basic Electrical Engineering Lab', credits: 1.0, type: 'lab' },
        { code: 'ESME191', name: 'Engineering Graphics & Design Lab', credits: 3.0, type: 'lab' }
      ]
    },
    '2nd Semester': {
      theory: [
        { code: 'BSM201', name: 'Mathematics-II', credits: 4.0, type: 'theory' },
        { code: 'BSCH201', name: 'Chemistry-I', credits: 4.0, type: 'theory' },
        { code: 'HMHU201', name: 'English Communication', credits: 2.0, type: 'theory' },
        { code: 'ESCS201', name: 'Programming for Problem Solving (C)', credits: 3.0, type: 'theory' }
      ],
      lab: [
        { code: 'BSCM201', name: 'Chemistry-I Laboratory', credits: 1.5, type: 'lab' },
        { code: 'ESCS291', name: 'Programming for Problem Solving Lab', credits: 2.0, type: 'lab' },
        { code: 'HMHU291', name: 'Language Laboratory', credits: 1.0, type: 'lab' }
      ]
    }
  },
  '2nd Year': {
    '3rd Semester': {
      theory: [
        { code: 'ESC301', name: 'Analog & Digital Electronics', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS301', name: 'Data Structures & Algorithms', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS302', name: 'Computer Organization', credits: 3.0, type: 'theory' },
        { code: 'BSC301', name: 'Mathematics-III (Differential Calculus)', credits: 2.0, type: 'theory' },
        { code: 'HSMC301', name: 'Economics for Engineers', credits: 3.0, type: 'theory' }
      ],
      lab: [
        { code: 'ESC391', name: 'Analog & Digital Electronics Lab', credits: 2.0, type: 'lab' },
        { code: 'PCC-CS391', name: 'Data Structures & Algorithms Lab', credits: 2.0, type: 'lab' },
        { code: 'PCC-CS392', name: 'Computer Organization Lab', credits: 2.0, type: 'lab' }
      ]
    },
    '4th Semester': {
      theory: [
        { code: 'PCC-CS401', name: 'Discrete Mathematics', credits: 4.0, type: 'theory' },
        { code: 'PCC-CS402', name: 'Computer Architecture', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS403', name: 'Formal Language & Automata Theory', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS404', name: 'Design & Analysis of Algorithms', credits: 3.0, type: 'theory' },
        { code: 'MC401', name: 'Environmental Sciences', credits: 2.0, type: 'theory' }
      ],
      lab: [
        { code: 'PCC-CS492', name: 'Computer Architecture Lab', credits: 2.0, type: 'lab' },
        { code: 'PCC-CS494', name: 'Design & Analysis of Algorithms Lab', credits: 2.0, type: 'lab' }
      ]
    }
  },
  '3rd Year': {
    '5th Semester': {
      theory: [
        { code: 'ESC501', name: 'Software Engineering', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS501', name: 'Compiler Design', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS502', name: 'Operating Systems', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS503', name: 'Object Oriented Programming', credits: 3.0, type: 'theory' }
      ],
      lab: [
        { code: 'ESC591', name: 'Software Engineering Lab', credits: 2.0, type: 'lab' },
        { code: 'PCC-CS592', name: 'Operating Systems Lab', credits: 2.0, type: 'lab' },
        { code: 'PCC-CS593', name: 'Object Oriented Programming Lab', credits: 2.0, type: 'lab' }
      ]
    },
    '6th Semester': {
      theory: [
        { code: 'PCC-CS601', name: 'Database Management Systems', credits: 3.0, type: 'theory' },
        { code: 'PCC-CS602', name: 'Computer Networks', credits: 3.0, type: 'theory' },
        { code: 'PEC-IT601D', name: 'Image Processing (Elective-II)', credits: 3.0, type: 'theory' },
        { code: 'OEC-IT601A', name: 'Numerical Methods (Open Elective-I)', credits: 3.0, type: 'theory' }
      ],
      lab: [
        { code: 'PCC-CS691', name: 'Database Management Systems Lab', credits: 2.0, type: 'lab' },
        { code: 'PCC-CS692', name: 'Computer Networks Lab', credits: 2.0, type: 'lab' }
      ]
    }
  },
  '4th Year': {
    '7th Semester': {
      theory: [
        { code: 'PEC-CS701B', name: 'Cloud Computing (Elective-IV)', credits: 3.0, type: 'theory' },
        { code: 'PEC-CS702E', name: 'Machine Learning (Elective-V)', credits: 3.0, type: 'theory' },
        { code: 'OEC-CS701A', name: 'Cyber Security (Open Elective-II)', credits: 3.0, type: 'theory' }
      ],
      lab: [
        { code: 'PROJ-CS781', name: 'Major Project-I Lab', credits: 4.0, type: 'lab' },
        { code: 'IND-CS782', name: 'Industrial Training & Seminar', credits: 2.0, type: 'lab' }
      ]
    },
    '8th Semester': {
      theory: [
        { code: 'PEC-CS801D', name: 'Cryptography & Network Security', credits: 3.0, type: 'theory' },
        { code: 'OEC-CS801B', name: 'Internet of Things (IoT)', credits: 3.0, type: 'theory' }
      ],
      lab: [
        { code: 'PROJ-CS881', name: 'Major Project-II Lab', credits: 6.0, type: 'lab' },
        { code: 'CV-CS882', name: 'Comprehensive Viva-Voce', credits: 1.0, type: 'lab' }
      ]
    }
  }
};

const ALL_THEORY_SUBJECTS = Object.values(MAKAUT_CURRICULUM).flatMap((sems) =>
  Object.values(sems).flatMap((s) => s.theory)
);
const ALL_LAB_SUBJECTS = Object.values(MAKAUT_CURRICULUM).flatMap((sems) =>
  Object.values(sems).flatMap((s) => s.lab)
);

function PublicVerificationScreen({ rollNo }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${VERIFY_URL}/${rollNo}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        setData({ valid: false, error: 'Unable to reach university verification server' });
        setLoading(false);
      });
  }, [rollNo]);

  return (
    <div className="luxury-wrapper" style={{ maxWidth: '580px', margin: '50px auto' }}>
      <div className="luxury-panel" style={{ padding: '32px', textAlign: 'center' }}>
        <div className="gold-letter-badge" style={{ margin: '0 auto 14px' }}>SR</div>
        <h1 style={{ fontSize: '1.35rem', marginBottom: '6px' }}>
          Official Marksheet Verification Portal
        </h1>
        <p className="sub-institution" style={{ marginBottom: '22px' }}>
          DIGITAL AUTHENTICITY CHECK • BBIT EXAMINATION CELL
        </p>

        {loading ? (
          <p>Verifying digital signature with University Database...</p>
        ) : !data || !data.valid ? (
          <div style={{ padding: '20px', border: '1.5px solid #ef4444', borderRadius: '18px', color: '#ef4444' }}>
            <h3>❌ UNVERIFIED / INVALID RECORD</h3>
            <p style={{ fontSize: '0.9rem', marginTop: '6px' }}>
              {data?.error || 'No official record matches this QR code.'}
            </p>
          </div>
        ) : (
          <div style={{ textAlign: 'left', border: '1.5px solid var(--gold-primary)', borderRadius: '18px', padding: '20px' }}>
            <div style={{ color: '#16a34a', fontWeight: 800, fontSize: '1.05rem', marginBottom: '14px', textAlign: 'center' }}>
              ✅ AUTHENTIC UNIVERSITY RECORD VERIFIED
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <div style={{ lineHeight: '1.8', fontSize: '0.9rem' }}>
                <div><strong>Candidate Name:</strong> {data.name}</div>
                <div><strong>University Roll No.:</strong> <span className="mono">{data.rollNo}</span></div>
                <div><strong>Registration No.:</strong> <span className="mono">{data.regNo}</span></div>
                <div><strong>Latest Semester:</strong> {data.year} ({data.semester}) • {data.session}</div>
                <div><strong>Latest SGPA:</strong> <strong style={{ color: 'var(--gold-primary)' }}>{Number(data.sgpa).toFixed(2)}</strong></div>
                <div><strong>Cumulative CGPA ({data.semestersCount || 1} Sem):</strong> <strong style={{ color: '#16a34a' }}>{Number(data.cgpa || data.sgpa).toFixed(2)}</strong></div>
                <div><strong>Pending XP Backlogs:</strong> <strong>{data.backlogsCount || 0}</strong></div>
              </div>
              {data.photo && (
                <img src={data.photo} alt={data.name} style={{ width: '90px', height: '105px', objectFit: 'cover', borderRadius: '14px', border: '1.5px solid var(--gold-primary)' }} />
              )}
            </div>
          </div>
        )}

        <button
          className="btn-outline-gold"
          style={{ marginTop: '22px' }}
          onClick={() => {
            window.location.href = window.location.origin;
          }}
        >
          ← Go to Main Result Portal
        </button>
      </div>
    </div>
  );
}

// Feature #11: Automated What-If SGPA / CGPA Target Simulator
function CgpaTargetSimulator({ student }) {
  const currentCgpa = Number(student.cgpa || student.sgpa || 0);
  const completedSems = Number(student.semestersCount || 1);
  const [targetCgpa, setTargetCgpa] = useState('9.00');
  const [remainingSems, setRemainingSems] = useState(String(Math.max(8 - completedSems, 1)));

  const target = parseFloat(targetCgpa) || 0;
  const rem = parseInt(remainingSems, 10) || 1;
  const totalSems = completedSems + rem;
  const requiredSgpa = (target * totalSems - currentCgpa * completedSems) / rem;

  let statusText = '';
  let statusColor = '#16a34a';
  if (requiredSgpa > 10) {
    statusText = `⚠️ Mathematically above 10.00 scale (${requiredSgpa.toFixed(2)} needed). Max achievable CGPA with 10.0 SGPA is ${((currentCgpa * completedSems + 10 * rem) / totalSems).toFixed(2)}.`;
    statusColor = '#ef4444';
  } else if (requiredSgpa <= 0) {
    statusText = '🎉 You have already surpassed this target CGPA!';
  } else {
    statusText = `🎯 You need an average SGPA of ${requiredSgpa.toFixed(2)} across the next ${rem} semester(s) to hit ${target.toFixed(2)} CGPA.`;
  }

  return (
    <div className="luxury-panel no-print" style={{ maxWidth: '1020px', margin: '18px auto', padding: '22px' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '6px', color: 'var(--gold-primary)' }}>
        🎯 What-If SGPA / CGPA Target Simulator
      </h3>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Current Cumulative CGPA: <strong>{currentCgpa.toFixed(2)}</strong> across <strong>{completedSems}</strong> completed semester(s).
      </p>
      <div className="row-2" style={{ marginBottom: '12px' }}>
        <div className="field-box" style={{ marginBottom: 0 }}>
          <label>DESIRED TARGET CGPA (OUT OF 10.0)</label>
          <input
            type="number"
            step="0.01"
            min="4"
            max="10"
            value={targetCgpa}
            onChange={(e) => setTargetCgpa(e.target.value)}
          />
        </div>
        <div className="field-box" style={{ marginBottom: 0 }}>
          <label>REMAINING SEMESTERS (1 TO 7)</label>
          <input
            type="number"
            min="1"
            max="7"
            value={remainingSems}
            onChange={(e) => setRemainingSems(e.target.value)}
          />
        </div>
      </div>
      <div style={{ padding: '12px 16px', borderRadius: '14px', background: 'var(--gold-soft)', fontWeight: 700, fontSize: '0.85rem', color: statusColor }}>
        {statusText}
      </div>
    </div>
  );
}

// Feature #13: Consolidated B.Tech Transcript & Admit Card Modal
function TranscriptAndAdmitModal({ student, mode, onClose }) {
  const history = student.semesterHistory || [];
  const nextSemNumber = Math.min((student.semestersCount || 1) + 1, 8);
  const nextSemLabel = `${nextSemNumber}${nextSemNumber === 1 ? 'st' : nextSemNumber === 2 ? 'nd' : nextSemNumber === 3 ? 'rd' : 'th'} Semester`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="grade-modal official-wide" onClick={(e) => e.stopPropagation()}>
        <div className="gold-double-border">
          <div className="modal-head">
            <div className="modal-univ">{student.universityName}</div>
            <div className="modal-col">{student.collegeName}</div>
            <div className="modal-ribbon">
              {mode === 'transcript'
                ? 'CONSOLIDATED B.TECH ACADEMIC TRANSCRIPT (ALL SEMESTERS)'
                : `PROVISIONAL EXAMINATION ADMIT CARD • ${nextSemLabel.toUpperCase()}`}
            </div>
          </div>

          <div className="modal-bio">
            <div className="bio-lines">
              <div><span>CANDIDATE NAME:</span> <strong>{student.name.toUpperCase()}</strong></div>
              <div><span>UNIVERSITY ROLL NO.:</span> <strong className="mono">{student.rollNo}</strong></div>
              <div><span>REGISTRATION NO.:</span> <strong className="mono">{student.regNo}</strong></div>
              <div><span>PROGRAM / STREAM:</span> <strong>B.Tech in Computer Science &amp; Engineering</strong></div>
              <div><span>FATHER&apos;S NAME:</span> <strong>{student.fatherName}</strong></div>
              <div><span>MOTHER&apos;S NAME:</span> <strong>{student.motherName}</strong></div>
            </div>
            {student.photo && <img src={student.photo} alt={student.name} className="modal-photo" />}
          </div>

          {mode === 'transcript' ? (
            <>
              <table className="modal-table">
                <thead>
                  <tr>
                    <th>ACADEMIC YEAR</th>
                    <th>SEMESTER</th>
                    <th>SESSION</th>
                    <th>TOTAL MARKS</th>
                    <th>PERCENTAGE</th>
                    <th>CREDITS</th>
                    <th>SGPA</th>
                    <th>RESULT STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => (
                    <tr key={i}>
                      <td>{h.year}</td>
                      <td><strong>{h.semester}</strong></td>
                      <td className="mono">{h.session}</td>
                      <td className="mono">{h.total} / {h.maxTotal}</td>
                      <td className="mono">{Number(h.percentage || 0).toFixed(2)}%</td>
                      <td className="mono">{Number(h.credits || 0).toFixed(1)}</td>
                      <td className="mono"><strong>{Number(h.sgpa || 0).toFixed(2)}</strong></td>
                      <td><strong>{h.status}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="modal-stats">
                <div>
                  <span>SEMESTERS COMPLETED</span>
                  <strong className="mono">{student.semestersCount || history.length}</strong>
                </div>
                <div>
                  <span>TOTAL CREDITS EARNED</span>
                  <strong className="mono">{Number(student.totalCreditsEarned || student.totalCredits || 0).toFixed(1)}</strong>
                </div>
                <div>
                  <span>FINAL CUMULATIVE CGPA</span>
                  <strong className="mono gold-sgpa">{Number(student.cgpa || student.sgpa || 0).toFixed(2)} / 10.0</strong>
                </div>
                <div>
                  <span>PENDING XP BACKLOGS</span>
                  <strong className={(student.backlogs || []).length === 0 ? 'pass-c' : 'fail-c'}>
                    {(student.backlogs || []).length}
                  </strong>
                </div>
              </div>
            </>
          ) : (
            <div style={{ padding: '14px', borderRadius: '16px', background: 'var(--surface-inset)', fontSize: '0.84rem', lineHeight: '1.8' }}>
              <div><strong>Examination Center:</strong> {student.collegeName} (Center Code: 276)</div>
              <div><strong>Eligible Examination:</strong> MAKAUT Even/Odd Semester University Examinations — {nextSemLabel}</div>
              <div><strong>Reporting Time:</strong> 30 Minutes Prior to Scheduled Shift with College Photo ID</div>
              <div style={{ marginTop: '10px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                * Computer-generated Provisional Admit Card verified against University Examination Cell records.
              </div>
            </div>
          )}

          <div className="sign-footer">
            <div>
              <div className="sign-rule"></div>
              <span>Candidate Signature</span>
            </div>
            <div className="grade-legend">
              VERIFIED DIGITAL DOCUMENT • BBIT EXAMINATION CELL
            </div>
            <div>
              <div className="sign-rule"></div>
              <span>Controller of Examinations</span>
            </div>
          </div>

          <div className="modal-footer-btns no-print">
            <button className="btn-solid-gold" onClick={() => window.print()}>
              🖨️ Print {mode === 'transcript' ? 'Consolidated Transcript' : 'Admit Card'}
            </button>
            <button className="btn-outline-gold" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Subject-Wise Analytics & Grade Distribution Visual Component
function SubjectAnalyticsPanel({ students }) {
  if (!students || students.length === 0) {
    return (
      <div style={{ padding: '28px', textAlign: 'center', opacity: 0.75 }}>
        No student records available for subject analytics.
      </div>
    );
  }

  const gradeCounts = { O: 0, E: 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  const subjectStats = {};

  students.forEach((st) => {
    (st.subjects || []).forEach((sub, idx) => {
      const mark = Number(st.marks?.[idx] ?? ((st.internalMarks?.[idx] || 0) + (st.endSemMarks?.[idx] || 0)));
      const gr = st.subGrades?.[idx] || (mark >= 90 ? 'O' : mark >= 80 ? 'E' : mark >= 70 ? 'A' : mark >= 60 ? 'B' : mark >= 50 ? 'C' : mark >= 40 ? 'D' : 'F');
      if (gradeCounts[gr] !== undefined) gradeCounts[gr]++;

      if (!subjectStats[sub.code]) {
        subjectStats[sub.code] = {
          code: sub.code,
          name: sub.name,
          totalMarks: 0,
          count: 0,
          passCount: 0,
          highest: 0
        };
      }
      subjectStats[sub.code].totalMarks += mark;
      subjectStats[sub.code].count++;
      if (mark >= 40) subjectStats[sub.code].passCount++;
      if (mark > subjectStats[sub.code].highest) subjectStats[sub.code].highest = mark;
    });
  });

  const maxGradeVal = Math.max(...Object.values(gradeCounts), 1);
  const subjectList = Object.values(subjectStats);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ border: '1.5px solid var(--border-subtle)', borderRadius: '20px', padding: '18px' }}>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '12px', color: 'var(--gold-primary)' }}>
          📊 OVERALL GRADE DISTRIBUTION (ALL SUBJECTS)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', alignItems: 'end', height: '130px', paddingTop: '14px' }}>
          {Object.entries(gradeCounts).map(([grade, count]) => {
            const pct = Math.round((count / maxGradeVal) * 100);
            const barColor = grade === 'F' ? '#ef4444' : grade === 'O' || grade === 'E' ? '#22c55e' : 'var(--gold-primary)';
            return (
              <div key={grade} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 800, marginBottom: '4px' }}>{count}</span>
                <div style={{ width: '62%', height: `${Math.max(pct, 8)}%`, background: barColor, borderRadius: '10px 10px 4px 4px', transition: 'height 0.3s' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 800, marginTop: '6px' }}>{grade}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ border: '1.5px solid var(--border-subtle)', borderRadius: '20px', padding: '18px' }}>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '12px', color: 'var(--gold-primary)' }}>
          📘 SUBJECT-WISE PERFORMANCE &amp; PASS RATE BREAKDOWN
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {subjectList.map((s) => {
            const avg = (s.totalMarks / s.count).toFixed(1);
            const passPct = ((s.passCount / s.count) * 100).toFixed(0);
            return (
              <div key={s.code} style={{ padding: '12px 14px', borderRadius: '14px', background: 'var(--gold-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '6px' }}>
                  <span><strong>{s.code}</strong> — {s.name} ({s.count} Students)</span>
                  <span className="mono">
                    Avg: <strong>{avg}%</strong> | High: <strong>{s.highest}</strong> | Pass: <strong style={{ color: Number(passPct) >= 75 ? '#16a34a' : '#ef4444' }}>{passPct}%</strong>
                  </span>
                </div>
                <div style={{ width: '100%', height: '9px', background: 'rgba(128,128,128,0.2)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ width: `${avg}%`, height: '100%', background: 'linear-gradient(90deg, var(--gold-primary), var(--gold-bright))' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function GradeCardView({ student, onClose, showClose, onSwitchSemester, isStudentSelf, onApplyReeval, onOpenDocModal }) {
  const subs = student.subjects || [];
  const theoryRows = [];
  const labRows = [];

  subs.forEach((sub, idx) => {
    const isLab =
      sub.type === 'lab' ||
      sub.name.toLowerCase().includes('lab') ||
      sub.name.toLowerCase().includes('project') ||
      sub.name.toLowerCase().includes('viva');

    const rowObj = {
      sub,
      internal: student.internalMarks ? student.internalMarks[idx] : '—',
      ese: student.endSemMarks ? student.endSemMarks[idx] : '—',
      total: student.marks ? student.marks[idx] : '—',
      grade: student.subGrades ? student.subGrades[idx] : '—',
      gp: student.gradePoints ? student.gradePoints[idx] : '—',
      cp: student.creditPoints ? Number(student.creditPoints[idx]).toFixed(1) : '—'
    };

    if (isLab) labRows.push(rowObj);
    else theoryRows.push(rowObj);
  });

  const maxTotal = subs.length * 100;
  const verifyLink = `${window.location.origin}/?verify=${encodeURIComponent(student.rollNo)}`;
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(verifyLink)}`;
  const history = student.semesterHistory || [];
  const backlogs = student.backlogs || [];

  return (
    <div className="gold-double-border">
      <div className="modal-head">
        <div className="modal-univ">{student.universityName}</div>
        <div className="modal-col">{student.collegeName}</div>
        <div className="modal-ribbon">
          PROVISIONAL GRADE CARD • B.TECH IN COMPUTER SCIENCE &amp; ENGINEERING
        </div>
      </div>

      {history.length > 1 && onSwitchSemester && (
        <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, opacity: 0.8 }}>SELECT SEMESTER:</span>
          {history.map((h) => (
            <button
              key={h.semester}
              type="button"
              className={h.semester === student.semester ? 'btn-solid-gold' : 'btn-outline-gold'}
              style={{ padding: '5px 12px', fontSize: '0.76rem' }}
              onClick={() => onSwitchSemester(student.rollNo, h.semester)}
            >
              {h.semester} (SGPA: {Number(h.sgpa).toFixed(2)})
            </button>
          ))}
        </div>
      )}

      <div className="modal-bio">
        <div className="bio-lines">
          <div><span>NAME OF CANDIDATE:</span> <strong>{student.name.toUpperCase()}</strong></div>
          <div><span>UNIVERSITY ROLL NO.:</span> <strong className="mono">{student.rollNo}</strong></div>
          <div><span>REGISTRATION NO.:</span> <strong className="mono">{student.regNo || '—'}</strong></div>
          <div><span>YEAR &amp; SEMESTER:</span> <strong>{student.year} — {student.semester} ({student.session})</strong></div>
          <div><span>FATHER&apos;S NAME:</span> <strong>{student.fatherName || '—'}</strong></div>
          <div><span>MOTHER&apos;S NAME:</span> <strong>{student.motherName || '—'}</strong></div>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <img
              src={qrImgUrl}
              alt="Verify QR"
              style={{ width: '82px', height: '82px', padding: '4px', background: '#fff', borderRadius: '10px', border: '1.5px solid var(--gold-primary)' }}
            />
            <div style={{ fontSize: '0.62rem', opacity: 0.8, marginTop: '2px', fontWeight: 700 }}>Scan to Verify</div>
          </div>
          {student.photo && (
            <img src={student.photo} alt="Candidate" className="modal-photo" />
          )}
        </div>
      </div>

      {theoryRows.length > 0 && (
        <>
          <div style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--gold-primary)', margin: '10px 0 6px', letterSpacing: '0.5px' }}>
            PART I : THEORY SUBJECTS (CA : 30 + THEORY ESE : 70)
          </div>
          <table className="modal-table">
            <thead>
              <tr>
                <th>PAPER CODE</th>
                <th>THEORY SUBJECT TITLE</th>
                <th>CA (30)</th>
                <th>THEORY (70)</th>
                <th>TOTAL (100)</th>
                <th>GRADE</th>
                <th>POINTS</th>
                <th>CREDIT</th>
                <th>CR. PTS</th>
                {isStudentSelf && <th className="no-print">SCRUTINY</th>}
              </tr>
            </thead>
            <tbody>
              {theoryRows.map((r, i) => (
                <tr key={r.sub.code + i}>
                  <td className="mono">{r.sub.code}</td>
                  <td>{r.sub.name}</td>
                  <td className="mono">{r.internal}</td>
                  <td className="mono">{r.ese}</td>
                  <td className="mono"><strong>{r.total}</strong></td>
                  <td><strong>{r.grade}</strong></td>
                  <td className="mono">{r.gp}</td>
                  <td className="mono">{Number(r.sub.credits || 3).toFixed(1)}</td>
                  <td className="mono">{r.cp}</td>
                  {isStudentSelf && (
                    <td className="no-print">
                      <button
                        type="button"
                        className="btn-outline-gold"
                        style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                        onClick={() => onApplyReeval(r.sub, r.total)}
                      >
                        Review
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {labRows.length > 0 && (
        <>
          <div style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--gold-primary)', margin: '14px 0 6px', letterSpacing: '0.5px' }}>
            PART II : LABORATORY / PRACTICAL SUBJECTS (PCA : 40 + PRACTICAL ESE : 60)
          </div>
          <table className="modal-table">
            <thead>
              <tr>
                <th>PAPER CODE</th>
                <th>LABORATORY SUBJECT TITLE</th>
                <th>PCA (40)</th>
                <th>LAB ESE (60)</th>
                <th>TOTAL (100)</th>
                <th>GRADE</th>
                <th>POINTS</th>
                <th>CREDIT</th>
                <th>CR. PTS</th>
                {isStudentSelf && <th className="no-print">SCRUTINY</th>}
              </tr>
            </thead>
            <tbody>
              {labRows.map((r, i) => (
                <tr key={r.sub.code + i}>
                  <td className="mono">{r.sub.code}</td>
                  <td>{r.sub.name}</td>
                  <td className="mono">{r.internal}</td>
                  <td className="mono">{r.ese}</td>
                  <td className="mono"><strong>{r.total}</strong></td>
                  <td><strong>{r.grade}</strong></td>
                  <td className="mono">{r.gp}</td>
                  <td className="mono">{Number(r.sub.credits || 1.5).toFixed(1)}</td>
                  <td className="mono">{r.cp}</td>
                  {isStudentSelf && (
                    <td className="no-print">
                      <button
                        type="button"
                        className="btn-outline-gold"
                        style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                        onClick={() => onApplyReeval(r.sub, r.total)}
                      >
                        Review
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <div className="modal-stats" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <div>
          <span>GRAND TOTAL</span>
          <strong className="mono">{student.total} / {maxTotal} ({Number(student.percentage || 0).toFixed(2)}%)</strong>
        </div>
        <div>
          <span>TOTAL CREDITS</span>
          <strong className="mono">{Number(student.totalCredits || 0).toFixed(1)}</strong>
        </div>
        <div>
          <span>SEMESTER SGPA</span>
          <strong className="mono gold-sgpa">{Number(student.sgpa || 0).toFixed(2)}</strong>
        </div>
        <div>
          <span>CUMULATIVE CGPA ({student.semestersCount || 1} SEM)</span>
          <strong className="mono" style={{ color: '#16a34a' }}>{Number(student.cgpa || student.sgpa || 0).toFixed(2)}</strong>
        </div>
        <div>
          <span>RESULT STATUS</span>
          <strong className={student.status && student.status.startsWith('PASS') ? 'pass-c' : 'fail-c'}>
            {student.status}
          </strong>
        </div>
      </div>

      {backlogs.length > 0 && (
        <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '14px', border: '1.5px solid #ef4444', background: 'rgba(239,68,68,0.1)', fontSize: '0.8rem' }}>
          <strong style={{ color: '#ef4444' }}>⚠️ PENDING XP BACKLOG PAPERS ({backlogs.length}): </strong>
          {backlogs.map((b, i) => (
            <span key={i}>
              {b.code} ({b.name} - {b.semester}: {b.marks}/100){i < backlogs.length - 1 ? ', ' : ''}
            </span>
          ))}
        </div>
      )}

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
          🖨️ Print Grade Card
        </button>
        {onOpenDocModal && (
          <>
            <button className="btn-outline-gold" onClick={() => onOpenDocModal('transcript')}>
              📜 Consolidated Transcript
            </button>
            <button className="btn-outline-gold" onClick={() => onOpenDocModal('admit')}>
              🎫 Next Sem Admit Card
            </button>
          </>
        )}
        <a
          href={verifyLink}
          target="_blank"
          rel="noreferrer"
          className="btn-outline-gold"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          🔗 Verify Link
        </a>
        {showClose && (
          <button className="btn-outline-gold" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const verifyRollParam = new URLSearchParams(window.location.search).get('verify');

  const [auth, setAuth] = useState(() => {
    const saved = sessionStorage.getItem('srm_auth');
    return saved ? JSON.parse(saved) : null;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('srm_theme') || 'light');
  const [noticeText, setNoticeText] = useState('');
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [draftNotice, setDraftNotice] = useState('');

  const [loginRole, setLoginRole] = useState('student');
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Admin Password Modal
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [currentAdminPass, setCurrentAdminPass] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [passChangeMsg, setPassChangeMsg] = useState('');

  // Student Self-Service Password, Transcript/Admit & Scrutiny States
  const [myRecord, setMyRecord] = useState(null);
  const [myScrutinyList, setMyScrutinyList] = useState([]);
  const [showStudentPassModal, setShowStudentPassModal] = useState(false);
  const [curStudentPass, setCurStudentPass] = useState('');
  const [newStudentPass, setNewStudentPass] = useState('');
  const [studentPassMsg, setStudentPassMsg] = useState('');
  const [docModalState, setDocModalState] = useState(null); // { student, mode: 'transcript' | 'admit' }

  const [reevalTarget, setReevalTarget] = useState(null);
  const [reevalReason, setReevalReason] = useState('');

  // Admin Dashboard Tabs, Filters, Audit Logs & Scrutiny Requests
  const [adminTab, setAdminTab] = useState('ledger'); // 'ledger' | 'analytics' | 'scrutiny' | 'audit'
  const [filterSem, setFilterSem] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [adminScrutinyList, setAdminScrutinyList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [students, setStudents] = useState([]);
  const [editingKey, setEditingKey] = useState(null);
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

  const defaultSemData = MAKAUT_CURRICULUM['1st Year']['2nd Semester'];
  const [theorySubjects, setTheorySubjects] = useState(defaultSemData.theory);
  const [caMarks, setCaMarks] = useState(defaultSemData.theory.map(() => ''));
  const [theoryEseMarks, setTheoryEseMarks] = useState(defaultSemData.theory.map(() => ''));

  const [labSubjects, setLabSubjects] = useState(defaultSemData.lab);
  const [pcaMarks, setPcaMarks] = useState(defaultSemData.lab.map(() => ''));
  const [labEseMarks, setLabEseMarks] = useState(defaultSemData.lab.map(() => ''));

  const [photo, setPhoto] = useState('');
  const [searchRoll, setSearchRoll] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [log, setLog] = useState('Claymorphism 3D Portal • Grace Rule, Transcript & Audit Trail Active');

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: auth?.token ? `Bearer ${auth.token}` : ''
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('srm_theme', theme);
  }, [theme]);

  useEffect(() => {
    fetch(THEME_URL)
      .then((r) => r.json())
      .then((d) => {
        if (d.theme) setTheme(d.theme);
      })
      .catch(() => {});

    fetch(NOTICE_URL)
      .then((r) => r.json())
      .then((d) => {
        if (d.notice !== undefined) setNoticeText(d.notice);
      })
      .catch(() => {});
  }, []);

  if (verifyRollParam) {
    return <PublicVerificationScreen rollNo={verifyRollParam} />;
  }

  const handleSaveNotice = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(ADMIN_NOTICE_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ notice: draftNotice })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setNoticeText(data.notice);
        setShowNoticeModal(false);
        setLog(`📢 ${data.message}`);
      }
    } catch {
      alert('Error updating notice');
    }
  };

  const handleThemeToggle = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      const res = await fetch(ADMIN_THEME_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ theme: nextTheme })
      });
      const data = await res.json();
      if (data.message) setLog(`🎨 ${data.message}`);
    } catch {
      setLog('Theme updated locally');
    }
  };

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
        headers: getAuthHeaders(),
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
        if (data.token) {
          const updatedAuth = { ...auth, adminId: data.adminId, token: data.token };
          setAuth(updatedAuth);
          sessionStorage.setItem('srm_auth', JSON.stringify(updatedAuth));
        }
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

  const handleStudentPasswordChange = async (e) => {
    e.preventDefault();
    setStudentPassMsg('');
    try {
      const res = await fetch(STUDENT_PASS_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          currentPassword: curStudentPass,
          newPassword: newStudentPass
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setStudentPassMsg(`❌ ${data.error}`);
      } else {
        setStudentPassMsg(`✅ ${data.message}`);
        setCurStudentPass('');
        setNewStudentPass('');
        setTimeout(() => {
          setShowStudentPassModal(false);
          setStudentPassMsg('');
        }, 1500);
      }
    } catch {
      setStudentPassMsg('❌ Error connecting to server');
    }
  };

  const fetchStudents = async (sortRank = false) => {
    try {
      const res = await fetch(`${API_URL}${sortRank ? '?sort=rank' : ''}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
      setLog(
        sortRank
          ? `C++ Merge Sort executed in O(n log n) — Ranked ${data.length} semester records`
          : `Synchronized ${data.length} verified university records from MongoDB`
      );
    } catch {
      setLog('Alert: Backend server connection error');
    }
  };

  const fetchAdminScrutiny = async () => {
    try {
      const res = await fetch(ADMIN_SCRUTINY_URL, { headers: getAuthHeaders() });
      const data = await res.json();
      if (Array.isArray(data)) setAdminScrutinyList(data);
    } catch {
      console.error('Error loading scrutiny requests');
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch(AUDIT_URL, { headers: getAuthHeaders() });
      const data = await res.json();
      if (Array.isArray(data)) setAuditLogs(data);
    } catch {
      console.error('Error loading audit logs');
    }
  };

  const handleApplyGraceMarks = async (st) => {
    if (!window.confirm(`Apply MAKAUT Grace Moderation (up to +3 marks for borderline 37-39 subjects) for ${st.name} (${st.semester})?`)) return;
    try {
      const res = await fetch(GRACE_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ rollNo: st.rollNo, semester: st.semester, maxGrace: 3 })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        alert(data.error);
      } else {
        alert(`✅ ${data.message}`);
        setLog(`✨ ${data.message}`);
        fetchStudents();
      }
    } catch {
      alert('Error applying grace moderation');
    }
  };

  const handleResolveScrutiny = async (id, status) => {
    const note = window.prompt(`Optional remark for marking this request as ${status}:`, status === 'Approved' ? 'Marks reviewed by Exam Cell' : 'No discrepancy found');
    if (note === null) return;
    try {
      const res = await fetch(`${ADMIN_SCRUTINY_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status, adminNote: note })
      });
      const data = await res.json();
      if (data.error) alert(data.error);
      else {
        setLog(`📝 ${data.message}`);
        fetchAdminScrutiny();
      }
    } catch {
      alert('Failed to update scrutiny request');
    }
  };

  const fetchMyResult = async (studentRoll, semName = '') => {
    try {
      const url = semName
        ? `${API_URL}/${studentRoll}?semester=${encodeURIComponent(semName)}`
        : `${API_URL}/${studentRoll}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.error) setMyRecord(data);
    } catch {
      console.error('Error loading student grade card');
    }
  };

  const fetchMyScrutiny = async () => {
    try {
      const res = await fetch(STUDENT_SCRUTINY_URL, { headers: getAuthHeaders() });
      const data = await res.json();
      if (Array.isArray(data)) setMyScrutinyList(data);
    } catch {
      console.error('Error loading student scrutiny');
    }
  };

  const handleSubmitReeval = async (e) => {
    e.preventDefault();
    if (!reevalTarget || !myRecord) return;
    try {
      const res = await fetch(SCRUTINY_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          semester: myRecord.semester,
          subjectCode: reevalTarget.sub.code,
          subjectName: reevalTarget.sub.name,
          currentMarks: reevalTarget.total,
          reason: reevalReason
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        alert(data.error);
      } else {
        alert(`✅ ${data.message}`);
        setReevalTarget(null);
        setReevalReason('');
        fetchMyScrutiny();
      }
    } catch {
      alert('Error submitting scrutiny request');
    }
  };

  const switchModalSemester = async (studentRoll, semName) => {
    try {
      const res = await fetch(`${API_URL}/${studentRoll}?semester=${encodeURIComponent(semName)}`);
      const data = await res.json();
      if (!data.error) setSelectedStudent(data);
    } catch {
      console.error('Error switching semester');
    }
  };

  useEffect(() => {
    if (!auth) return;
    if (auth.role === 'admin') {
      fetchStudents();
      fetchAdminScrutiny();
    } else if (auth.role === 'student') {
      fetchMyResult(auth.rollNo);
      fetchMyScrutiny();
    }
  }, [auth]);

  // --- LOGIN SCREEN ---
  if (!auth) {
    return (
      <div className="luxury-wrapper" style={{ maxWidth: '520px', margin: '45px auto' }}>
        {noticeText && (
          <div className="luxury-panel" style={{ marginBottom: '18px', padding: '14px 18px', fontSize: '0.84rem', lineHeight: '1.5', borderLeft: '4px solid var(--gold-primary)' }}>
            {noticeText}
          </div>
        )}

        <div className="luxury-panel" style={{ padding: '32px' }}>
          <div className="header-identity" style={{ marginBottom: '22px' }}>
            <div className="gold-letter-badge">SR</div>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>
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
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {loginError && (
              <div style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 600 }}>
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

          <p style={{ fontSize: '0.78rem', opacity: 0.78, marginTop: '14px', textAlign: 'center' }}>
            {loginRole === 'admin'
              ? 'Secured with JWT Token, Scrypt Encryption & Security Audit Trail.'
              : 'Students can log in using their University Roll No. & Password (default: Registration No.).'}
          </p>
        </div>
      </div>
    );
  }

  // --- STUDENT DASHBOARD ---
  if (auth.role === 'student') {
    return (
      <div className="luxury-wrapper">
        {noticeText && (
          <div className="luxury-panel no-print" style={{ marginBottom: '16px', padding: '12px 18px', fontSize: '0.84rem', borderLeft: '4px solid var(--gold-primary)' }}>
            {noticeText}
          </div>
        )}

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
              Student Portal
            </span>
            <button onClick={handleThemeToggle} className="btn-outline-gold">
              {theme === 'dark' ? '☀️ White-Gold' : '🌙 Dark-Gold'}
            </button>
            <button
              onClick={() => { setShowStudentPassModal(true); setStudentPassMsg(''); }}
              className="btn-outline-gold"
            >
              🔑 Change Password
            </button>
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
          <>
            <div className="grade-modal official-wide" style={{ margin: '18px auto', position: 'static' }}>
              <GradeCardView
                student={myRecord}
                showClose={false}
                isStudentSelf={true}
                onApplyReeval={(sub, total) => { setReevalTarget({ sub, total }); setReevalReason(''); }}
                onSwitchSemester={(rNo, sem) => fetchMyResult(rNo, sem)}
                onOpenDocModal={(mode) => setDocModalState({ student: myRecord, mode })}
              />
            </div>

            <CgpaTargetSimulator student={myRecord} />
          </>
        )}

        {myScrutinyList.length > 0 && (
          <div className="luxury-panel no-print" style={{ maxWidth: '1020px', margin: '18px auto', padding: '22px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--gold-primary)' }}>
              📝 My Re-evaluation / Scrutiny Requests
            </h3>
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>SEMESTER</th>
                    <th>SUBJECT</th>
                    <th>CURRENT MARKS</th>
                    <th>REASON</th>
                    <th>STATUS</th>
                    <th>EXAM CELL REMARK</th>
                  </tr>
                </thead>
                <tbody>
                  {myScrutinyList.map((req) => (
                    <tr key={req._id}>
                      <td>{req.semester}</td>
                      <td><strong>{req.subjectCode}</strong> — {req.subjectName}</td>
                      <td className="mono">{req.currentMarks}/100</td>
                      <td>{req.reason}</td>
                      <td>
                        <span className={`status-tag ${req.status === 'Approved' ? 'pass' : req.status === 'Rejected' ? 'fail' : ''}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>{req.adminNote || 'Awaiting review'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {docModalState && (
          <TranscriptAndAdmitModal
            student={docModalState.student}
            mode={docModalState.mode}
            onClose={() => setDocModalState(null)}
          />
        )}

        {showStudentPassModal && (
          <div className="modal-overlay" onClick={() => setShowStudentPassModal(false)}>
            <div className="luxury-panel" style={{ maxWidth: '400px', width: '90%', padding: '26px' }} onClick={(e) => e.stopPropagation()}>
              <h2 style={{ marginBottom: '6px' }}>🔑 Change Student Password</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Replace your default Registration No. password with a personal password.
              </p>
              <form onSubmit={handleStudentPasswordChange}>
                <div className="field-box">
                  <label>CURRENT PASSWORD</label>
                  <input type="password" value={curStudentPass} onChange={(e) => setCurStudentPass(e.target.value)} required />
                </div>
                <div className="field-box">
                  <label>NEW PASSWORD (MIN 4 CHARS)</label>
                  <input type="password" value={newStudentPass} onChange={(e) => setNewStudentPass(e.target.value)} required />
                </div>
                {studentPassMsg && <div style={{ fontSize: '0.84rem', marginBottom: '12px', color: 'var(--gold-primary)', fontWeight: 700 }}>{studentPassMsg}</div>}
                <div className="row-2">
                  <button type="submit" className="btn-solid-gold">Update Password</button>
                  <button type="button" className="btn-outline-gold" onClick={() => setShowStudentPassModal(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {reevalTarget && (
          <div className="modal-overlay" onClick={() => setReevalTarget(null)}>
            <div className="luxury-panel" style={{ maxWidth: '440px', width: '90%', padding: '26px' }} onClick={(e) => e.stopPropagation()}>
              <h2 style={{ marginBottom: '6px' }}>📝 Apply for Script Scrutiny / Re-evaluation</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Subject: <strong>{reevalTarget.sub.code} — {reevalTarget.sub.name}</strong> (Current Total: {reevalTarget.total}/100)
              </p>
              <form onSubmit={handleSubmitReeval}>
                <div className="field-box">
                  <label>REASON FOR RE-EVALUATION</label>
                  <input
                    type="text"
                    placeholder="e.g., Expected higher marks in Theory ESE / Retotaling request"
                    value={reevalReason}
                    onChange={(e) => setReevalReason(e.target.value)}
                    required
                  />
                </div>
                <div className="row-2">
                  <button type="submit" className="btn-solid-gold">Submit Request</button>
                  <button type="button" className="btn-outline-gold" onClick={() => setReevalTarget(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- ADMIN FULL CONTROL VIEW ---
  const applyCurriculum = (yr, sem) => {
    const semObj = MAKAUT_CURRICULUM[yr][sem];
    setTheorySubjects(semObj.theory);
    setCaMarks(semObj.theory.map(() => ''));
    setTheoryEseMarks(semObj.theory.map(() => ''));
    setLabSubjects(semObj.lab);
    setPcaMarks(semObj.lab.map(() => ''));
    setLabEseMarks(semObj.lab.map(() => ''));
  };

  const resetForm = () => {
    setEditingKey(null);
    setRollNo('');
    setRegNo('');
    setStudentPassword('');
    setName('');
    setFatherName('');
    setMotherName('');
    setPhoto('');
    applyCurriculum(selectedYear, selectedSem);
  };

  const handleEditClick = (st) => {
    setEditingKey({ rollNo: st.rollNo, semester: st.semester });
    setRollNo(st.rollNo);
    setRegNo(st.regNo || '');
    setStudentPassword('');
    setSession(st.session || '2025-26');
    setName(st.name || '');
    setFatherName(st.fatherName || '');
    setMotherName(st.motherName || '');
    setCollegeName(st.collegeName || 'Budge Budge Institute of Technology (BBIT)');
    setUniversityName(st.universityName || 'Maulana Abul Kalam Azad University of Technology (MAKAUT)');
    if (st.year && MAKAUT_CURRICULUM[st.year]) setSelectedYear(st.year);
    if (st.semester) setSelectedSem(st.semester);
    setPhoto(st.photo || '');

    const thSubs = [];
    const thCa = [];
    const thEse = [];
    const lbSubs = [];
    const lbPca = [];
    const lbEse = [];

    (st.subjects || []).forEach((sub, i) => {
      const isLab =
        sub.type === 'lab' ||
        sub.name.toLowerCase().includes('lab') ||
        sub.name.toLowerCase().includes('project') ||
        sub.name.toLowerCase().includes('viva');
      if (isLab) {
        lbSubs.push({ ...sub, type: 'lab' });
        lbPca.push(st.internalMarks ? String(st.internalMarks[i]) : '');
        lbEse.push(st.endSemMarks ? String(st.endSemMarks[i]) : '');
      } else {
        thSubs.push({ ...sub, type: 'theory' });
        thCa.push(st.internalMarks ? String(st.internalMarks[i]) : '');
        thEse.push(st.endSemMarks ? String(st.endSemMarks[i]) : '');
      }
    });

    if (thSubs.length > 0) {
      setTheorySubjects(thSubs);
      setCaMarks(thCa);
      setTheoryEseMarks(thEse);
    }
    if (lbSubs.length > 0) {
      setLabSubjects(lbSubs);
      setPcaMarks(lbPca);
      setLabEseMarks(lbEse);
    }

    setLog(`✏️ Editing ${st.name} (${st.rollNo} • ${st.semester})`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleYearChange = (newYear) => {
    setSelectedYear(newYear);
    const firstSem = Object.keys(MAKAUT_CURRICULUM[newYear])[0];
    setSelectedSem(firstSem);
    applyCurriculum(newYear, firstSem);
  };

  const handleSemChange = (newSem) => {
    setSelectedSem(newSem);
    applyCurriculum(selectedYear, newSem);
  };

  const handleTheorySubjectChoice = (index, code) => {
    const found = ALL_THEORY_SUBJECTS.find((s) => s.code === code);
    if (!found) return;
    const updated = [...theorySubjects];
    updated[index] = found;
    setTheorySubjects(updated);
  };

  const handleLabSubjectChoice = (index, code) => {
    const found = ALL_LAB_SUBJECTS.find((s) => s.code === code);
    if (!found) return;
    const updated = [...labSubjects];
    updated[index] = found;
    setLabSubjects(updated);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const fillSampleCandidate = () => {
    setEditingKey(null);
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
    const semObj = MAKAUT_CURRICULUM['1st Year']['2nd Semester'];
    setTheorySubjects(semObj.theory);
    setCaMarks(['27', '28', '26', '29']);
    setTheoryEseMarks(['61', '63', '60', '65']);
    setLabSubjects(semObj.lab);
    setPcaMarks(['37', '38', '36']);
    setLabEseMarks(['55', '57', '54']);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const combinedSubjects = [
      ...theorySubjects.map((s) => ({ ...s, type: 'theory' })),
      ...labSubjects.map((s) => ({ ...s, type: 'lab' }))
    ];
    const combinedInternal = [...caMarks.map(Number), ...pcaMarks.map(Number)];
    const combinedEse = [...theoryEseMarks.map(Number), ...labEseMarks.map(Number)];

    const isEditing = Boolean(editingKey);
    const endpoint = isEditing ? `${API_URL}/${editingKey.rollNo}` : API_URL;
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(endpoint, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify({
        rollNo: rollNo.trim(),
        regNo: regNo.trim(),
        password: studentPassword.trim() || (isEditing ? '' : regNo.trim()),
        session: session.trim(),
        name: name.trim(),
        fatherName: fatherName.trim(),
        motherName: motherName.trim(),
        collegeName: collegeName.trim(),
        universityName: universityName.trim(),
        year: selectedYear,
        semester: isEditing ? editingKey.semester : selectedSem,
        subjects: combinedSubjects,
        photo,
        internalMarks: combinedInternal,
        endSemMarks: combinedEse
      })
    });
    const data = await res.json();
    if (data.error) {
      alert(data.error);
      setLog(`⚠️ ${data.error}`);
    } else {
      setLog(`✅ ${data.message}`);
      resetForm();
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
      setLog(`C++ Linear Search located ${data.name} (${data.rollNo}) • CGPA: ${data.cgpa}`);
    }
  };

  const handleDelete = async (roll, sem) => {
    if (!window.confirm(`Permanently remove ${sem} record for Roll No ${roll}?`)) return;
    await fetch(`${API_URL}/${roll}?semester=${encodeURIComponent(sem)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    setLog(`Removed ${sem} record for Roll No ${roll}`);
    fetchStudents();
  };

  const filteredStudents = students.filter((s) => {
    const semOk = filterSem === 'ALL' || s.semester === filterSem;
    const statusOk =
      filterStatus === 'ALL' ||
      (filterStatus === 'PASS' && s.status && s.status.startsWith('PASS')) ||
      (filterStatus === 'XP' && (!s.status || !s.status.startsWith('PASS')));
    return semOk && statusOk;
  });

  const handleExportCSV = () => {
    if (filteredStudents.length === 0) return alert('No student records to export');
    const headers = [
      'Rank', 'Roll No', 'Registration No', 'Student Name', 'Father Name',
      'Mother Name', 'Year', 'Semester', 'Session', 'Total Marks',
      'Percentage', 'SGPA', 'CGPA', 'Backlogs', 'Status'
    ];
    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      `"${s.rollNo}"`,
      `"${s.regNo || ''}"`,
      `"${s.name}"`,
      `"${s.fatherName || ''}"`,
      `"${s.motherName || ''}"`,
      `"${s.year}"`,
      `"${s.semester}"`,
      `"${s.session}"`,
      s.total,
      Number(s.percentage || 0).toFixed(2),
      Number(s.sgpa || 0).toFixed(2),
      Number(s.cgpa || s.sgpa || 0).toFixed(2),
      (s.backlogs || []).length,
      `"${s.status}"`
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `MAKAUT_Merit_List_${filterSem.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setLog(`📥 Exported ${filteredStudents.length} filtered student records to CSV`);
  };

  const handleDownloadTemplate = () => {
    const allSubs = [
      ...theorySubjects.map((s) => ({ ...s, type: 'theory' })),
      ...labSubjects.map((s) => ({ ...s, type: 'lab' }))
    ];
    const subHeaders = allSubs.flatMap((s) => [
      `${s.code}_Internal(${s.type === 'lab' ? 'PCA40' : 'CA30'})`,
      `${s.code}_ESE(${s.type === 'lab' ? 'Lab60' : 'Th70'})`
    ]);
    const headers = [
      'rollNo', 'regNo', 'password', 'name', 'fatherName', 'motherName', ...subHeaders
    ];
    const sampleMarks = allSubs.flatMap((s) => (s.type === 'lab' ? ['36', '54'] : ['26', '62']));
    const sampleRow = [
      '27600125020', '252760110111', 'pass123', 'Rahul Sharma', 'Suresh Sharma', 'Anita Sharma', ...sampleMarks
    ];
    const csv =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), sampleRow.join(',')].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `Bulk_Upload_Template_${selectedSem.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target.result;
        const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
        if (lines.length < 2) return alert('CSV file must have a header row and at least 1 student row.');

        const allSubs = [
          ...theorySubjects.map((s) => ({ ...s, type: 'theory' })),
          ...labSubjects.map((s) => ({ ...s, type: 'lab' }))
        ];

        const records = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
          if (cols.length < 6 + allSubs.length * 2) continue;

          const internalMarks = [];
          const endSemMarks = [];
          for (let j = 0; j < allSubs.length; j++) {
            internalMarks.push(Number(cols[6 + j * 2] || 0));
            endSemMarks.push(Number(cols[6 + j * 2 + 1] || 0));
          }

          records.push({
            rollNo: cols[0],
            regNo: cols[1],
            password: cols[2],
            name: cols[3],
            fatherName: cols[4],
            motherName: cols[5],
            session,
            collegeName,
            universityName,
            year: selectedYear,
            semester: selectedSem,
            subjects: allSubs,
            internalMarks,
            endSemMarks
          });
        }

        if (records.length === 0) {
          return alert('No valid student rows matched the selected semester subject count. Download the CSV Template first.');
        }

        setLog(`⏳ Processing ${records.length} students via C++17 Engine...`);
        const res = await fetch(BULK_URL, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ records })
        });
        const data = await res.json();
        if (data.error) {
          alert(data.error);
        } else {
          alert(data.message);
          setLog(`✅ ${data.message}`);
          fetchStudents();
        }
      } catch {
        alert('Error parsing CSV file');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const totalCount = filteredStudents.length;
  const passCount = filteredStudents.filter((s) => s.status && s.status.startsWith('PASS')).length;
  const passRate = totalCount ? ((passCount / totalCount) * 100).toFixed(2) : '0.00';
  const topSgpa = totalCount ? Math.max(...filteredStudents.map((s) => Number(s.sgpa || 0))).toFixed(2) : '0.00';
  const avgSgpa = totalCount
    ? (filteredStudents.reduce((acc, s) => acc + Number(s.sgpa || 0), 0) / totalCount).toFixed(2)
    : '0.00';
  const pendingScrutinyCount = adminScrutinyList.filter((r) => r.status === 'Pending').length;
  const availableSemesters = [...new Set(students.map((s) => s.semester))];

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
            Claymorphism 3D • JWT Secured
          </span>
          <button
            onClick={() => { setDraftNotice(noticeText); setShowNoticeModal(true); }}
            className="btn-outline-gold"
          >
            📢 Notice Board
          </button>
          <button onClick={handleThemeToggle} className="btn-outline-gold">
            {theme === 'dark' ? '☀️ White-Gold' : '🌙 Dark-Gold'}
          </button>
          <button
            onClick={() => { setShowChangePassModal(true); setPassChangeMsg(''); }}
            className="btn-outline-gold"
          >
            🔑 Password
          </button>
          <button onClick={handleLogout} className="btn-outline-gold">
            Logout
          </button>
        </div>
      </header>

      <section className="kpi-row">
        <div className="gold-top-card">
          <span className="kpi-head">FILTERED SEMESTER ENTRIES</span>
          <div className="kpi-num">{totalCount}</div>
          <span className="kpi-caption">Verified Examination Records</span>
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
        <span className="tel-tag">14/14 Enterprise Features Live</span>
      </div>

      <div className="main-grid">
        <aside className="luxury-panel">
          <div className="panel-title-row">
            <div>
              <h2>{editingKey ? `✏️ Edit (${editingKey.rollNo} • ${editingKey.semester})` : 'Examination Marks Entry'}</h2>
              <p>Add any semester for same Roll No. to compute CGPA</p>
            </div>
            {editingKey ? (
              <button type="button" className="btn-demo" onClick={resetForm}>
                Cancel Edit
              </button>
            ) : (
              <button type="button" className="btn-demo" onClick={fillSampleCandidate}>
                Auto-Fill Demo
              </button>
            )}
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
                  disabled={Boolean(editingKey)}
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
                <label>{editingKey ? 'RESET PASSWORD (OPTIONAL)' : 'STUDENT LOGIN PASSWORD'}</label>
                <input
                  type="text"
                  placeholder={editingKey ? 'Leave blank to keep old' : 'Default: Reg No. / Prev Sem'}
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
                  disabled={Boolean(editingKey)}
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
                  disabled={Boolean(editingKey)}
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

            <div className="section-sep">📘 THEORY SUBJECTS • CA (MAX 30) + THEORY ESE (MAX 70)</div>
            <div className="marks-container">
              {theorySubjects.map((sub, i) => (
                <div className="mark-line-college" key={'th-' + i}>
                  <div className="sub-select-row">
                    <select
                      className="subject-picker"
                      value={sub.code}
                      onChange={(e) => handleTheorySubjectChoice(i, e.target.value)}
                    >
                      {ALL_THEORY_SUBJECTS.map((opt) => (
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
                      onChange={(e) => {
                        const up = [...caMarks];
                        up[i] = e.target.value;
                        setCaMarks(up);
                      }}
                      required
                    />
                    <input
                      type="number"
                      min="0"
                      max="70"
                      placeholder="Theory (70)"
                      value={theoryEseMarks[i]}
                      onChange={(e) => {
                        const up = [...theoryEseMarks];
                        up[i] = e.target.value;
                        setTheoryEseMarks(up);
                      }}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="section-sep" style={{ marginTop: '16px' }}>
              🔬 LABORATORY SUBJECTS • PCA (MAX 40) + LAB ESE (MAX 60)
            </div>
            <div className="marks-container">
              {labSubjects.map((sub, i) => (
                <div className="mark-line-college" key={'lab-' + i}>
                  <div className="sub-select-row">
                    <select
                      className="subject-picker"
                      value={sub.code}
                      onChange={(e) => handleLabSubjectChoice(i, e.target.value)}
                    >
                      {ALL_LAB_SUBJECTS.map((opt) => (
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
                      max="40"
                      placeholder="PCA (40)"
                      value={pcaMarks[i]}
                      onChange={(e) => {
                        const up = [...pcaMarks];
                        up[i] = e.target.value;
                        setPcaMarks(up);
                      }}
                      required
                    />
                    <input
                      type="number"
                      min="0"
                      max="60"
                      placeholder="Lab ESE (60)"
                      value={labEseMarks[i]}
                      onChange={(e) => {
                        const up = [...labEseMarks];
                        up[i] = e.target.value;
                        setLabEseMarks(up);
                      }}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" className="btn-gold-submit" style={{ marginTop: '14px' }}>
              {editingKey
                ? '💾 Recalculate via C++ & Update Record'
                : 'Compute SGPA & CGPA via C++ & Publish'}
            </button>
          </form>
        </aside>

        <main className="luxury-panel">
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={adminTab === 'ledger' ? 'btn-solid-gold' : 'btn-outline-gold'}
              onClick={() => setAdminTab('ledger')}
            >
              📋 Result Ledger ({filteredStudents.length})
            </button>
            <button
              type="button"
              className={adminTab === 'analytics' ? 'btn-solid-gold' : 'btn-outline-gold'}
              onClick={() => setAdminTab('analytics')}
            >
              📊 Subject Analytics &amp; Charts
            </button>
            <button
              type="button"
              className={adminTab === 'scrutiny' ? 'btn-solid-gold' : 'btn-outline-gold'}
              onClick={() => { setAdminTab('scrutiny'); fetchAdminScrutiny(); }}
            >
              📝 Scrutiny Requests {pendingScrutinyCount > 0 ? `(${pendingScrutinyCount})` : ''}
            </button>
            <button
              type="button"
              className={adminTab === 'audit' ? 'btn-solid-gold' : 'btn-outline-gold'}
              onClick={() => { setAdminTab('audit'); fetchAuditLogs(); }}
            >
              🛡️ Security Audit Log
            </button>
          </div>

          {adminTab === 'analytics' ? (
            <SubjectAnalyticsPanel students={filteredStudents} />
          ) : adminTab === 'audit' ? (
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>TIMESTAMP</th>
                    <th>ACTOR</th>
                    <th>ACTION</th>
                    <th>TARGET</th>
                    <th>DETAILS</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-ledger">No audit events recorded yet.</td>
                    </tr>
                  ) : (
                    auditLogs.map((a) => (
                      <tr key={a._id}>
                        <td className="mono" style={{ fontSize: '0.75rem' }}>
                          {new Date(a.timestamp).toLocaleString()}
                        </td>
                        <td><strong>{a.actor}</strong></td>
                        <td><span className="sem-badge-inline">{a.action}</span></td>
                        <td className="mono">{a.target}</td>
                        <td>{a.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : adminTab === 'scrutiny' ? (
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>CANDIDATE</th>
                    <th>SEMESTER &amp; SUBJECT</th>
                    <th>MARKS</th>
                    <th>STUDENT REASON</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {adminScrutinyList.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-ledger">No scrutiny / re-evaluation requests submitted yet.</td>
                    </tr>
                  ) : (
                    adminScrutinyList.map((req) => (
                      <tr key={req._id}>
                        <td>
                          <strong>{req.studentName}</strong>
                          <div className="cand-roll">Roll: {req.rollNo}</div>
                        </td>
                        <td>
                          <div>{req.semester}</div>
                          <strong>{req.subjectCode}</strong> — {req.subjectName}
                        </td>
                        <td className="mono">{req.currentMarks}/100</td>
                        <td>{req.reason}</td>
                        <td>
                          <span className={`status-tag ${req.status === 'Approved' ? 'pass' : req.status === 'Rejected' ? 'fail' : ''}`}>
                            {req.status}
                          </span>
                          {req.adminNote && <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>{req.adminNote}</div>}
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button
                            className="btn-card-view"
                            onClick={() => handleResolveScrutiny(req._id, 'Approved')}
                          >
                            Approve
                          </button>
                          <button
                            className="btn-del-row"
                            onClick={() => handleResolveScrutiny(req._id, 'Rejected')}
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <>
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
                    🏆 Merit List
                  </button>
                  <button onClick={handleExportCSV} className="btn-outline-gold">
                    📥 Export CSV
                  </button>
                  <button onClick={handleDownloadTemplate} className="btn-outline-gold">
                    📄 CSV Template
                  </button>
                  <label className="btn-outline-gold" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                    📤 Bulk Upload CSV
                    <input type="file" accept=".csv" onChange={handleBulkCSVUpload} hidden />
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-muted)' }}>ARCHIVE FILTERS:</span>
                <select
                  className="luxury-select"
                  style={{ width: 'auto', padding: '7px 14px', fontSize: '0.8rem' }}
                  value={filterSem}
                  onChange={(e) => setFilterSem(e.target.value)}
                >
                  <option value="ALL">All Semesters ({students.length})</option>
                  {availableSemesters.map((sem) => (
                    <option key={sem} value={sem}>{sem}</option>
                  ))}
                </select>
                <select
                  className="luxury-select"
                  style={{ width: 'auto', padding: '7px 14px', fontSize: '0.8rem' }}
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="ALL">All Status (Pass + XP)</option>
                  <option value="PASS">Clear Pass Only</option>
                  <option value="XP">XP Backlog Only</option>
                </select>
              </div>

              <div className="table-scroll">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>RANK</th>
                      <th>CANDIDATE &amp; REG NO</th>
                      <th>BATCH &amp; INSTITUTION</th>
                      <th>TOTAL / %</th>
                      <th>SGPA / CGPA</th>
                      <th>STATUS</th>
                      <th style={{ textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="empty-ledger">
                          No matching records found. Adjust filters or publish results on the left.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s, idx) => {
                        const maxT = (s.subjects ? s.subjects.length : 5) * 100;
                        const xpCount = (s.backlogs || []).length;
                        return (
                          <tr key={`${s.rollNo}-${s.semester}-${idx}`}>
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
                              <div className="mono-total">{s.total}/{maxT}</div>
                              <div className="mono-pct">{Number(s.percentage).toFixed(2)}%</div>
                            </td>
                            <td>
                              <span className="sgpa-pill">SGPA: {Number(s.sgpa || 0).toFixed(2)}</span>
                              <div style={{ fontSize: '0.74rem', marginTop: '4px', color: '#16a34a', fontWeight: 800 }}>
                                CGPA: {Number(s.cgpa || s.sgpa || 0).toFixed(2)} ({s.semestersCount || 1} Sem)
                              </div>
                            </td>
                            <td>
                              <span className={`status-tag ${s.status && s.status.startsWith('PASS') ? 'pass' : 'fail'}`}>
                                {s.status}
                              </span>
                              {xpCount > 0 && (
                                <div style={{ fontSize: '0.72rem', color: '#ef4444', marginTop: '3px', fontWeight: 700 }}>
                                  {xpCount} XP Pending
                                </div>
                              )}
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <button className="btn-card-view" onClick={() => setSelectedStudent(s)}>
                                Grade Card
                              </button>
                              {xpCount > 0 && (
                                <button
                                  className="btn-outline-gold"
                                  style={{ padding: '6px 9px', fontSize: '0.75rem', marginLeft: '5px' }}
                                  title="Apply MAKAUT Grace Marks (+1 to +3)"
                                  onClick={() => handleApplyGraceMarks(s)}
                                >
                                  ✨ Grace
                                </button>
                              )}
                              <button
                                className="btn-outline-gold"
                                style={{ padding: '6px 10px', fontSize: '0.76rem', marginLeft: '5px' }}
                                onClick={() => handleEditClick(s)}
                              >
                                Edit
                              </button>
                              <button className="btn-del-row" onClick={() => handleDelete(s.rollNo, s.semester)}>
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>

      {showNoticeModal && (
        <div className="modal-overlay" onClick={() => setShowNoticeModal(false)}>
          <div className="luxury-panel" style={{ maxWidth: '480px', width: '90%', padding: '26px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '6px' }}>📢 Examination Notice Board</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Displayed live on the Login Page and Student Result Dashboard.
            </p>
            <form onSubmit={handleSaveNotice}>
              <div className="field-box">
                <label>ANNOUNCEMENT MESSAGE</label>
                <input
                  type="text"
                  placeholder="Enter notice message (leave blank to hide banner)"
                  value={draftNotice}
                  onChange={(e) => setDraftNotice(e.target.value)}
                />
              </div>
              <div className="row-2">
                <button type="submit" className="btn-solid-gold">Publish Notice</button>
                <button type="button" className="btn-outline-gold" onClick={() => setShowNoticeModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showChangePassModal && (
        <div className="modal-overlay" onClick={() => setShowChangePassModal(false)}>
          <div
            className="luxury-panel"
            style={{ maxWidth: '420px', width: '90%', padding: '28px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: '6px' }}>🔑 Update Admin Credentials</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              Encrypted with Scrypt &amp; saved in MongoDB Atlas.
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
                <div style={{ fontSize: '0.85rem', marginBottom: '12px', color: 'var(--gold-primary)', fontWeight: 700 }}>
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

      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="grade-modal official-wide" onClick={(e) => e.stopPropagation()}>
            <GradeCardView
              student={selectedStudent}
              showClose={true}
              onClose={() => setSelectedStudent(null)}
              onSwitchSemester={switchModalSemester}
              onOpenDocModal={(mode) => {
                setDocModalState({ student: selectedStudent, mode });
                setSelectedStudent(null);
              }}
            />
          </div>
        </div>
      )}

      {docModalState && (
        <TranscriptAndAdmitModal
          student={docModalState.student}
          mode={docModalState.mode}
          onClose={() => setDocModalState(null)}
        />
      )}
    </div>
  );
}