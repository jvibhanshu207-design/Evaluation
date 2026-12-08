import React, { useState } from 'react';
import { Users, Search, Award, Mail, CheckCircle2 } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useCourses } from '../../context/CourseContext';
import Modal from '../../components/common/Modal';
import ProgressBar from '../../components/common/ProgressBar';
import '../PortalShared.css';

export default function TeacherStudentsPage() {
  const { students, enrollments, attendance, quizSubmissions, updateUserRecord } = useLms();
  const { courses } = useCourses();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [evalStudent, setEvalStudent] = useState(null);
  const [gpaInput, setGpaInput] = useState('');
  const [remarkInput, setRemarkInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.studentId || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (selectedCourse === 'All') return matchesSearch;
    const isEnrolledInCourse =
      enrollments.some((e) => e.studentId === s.id && e.courseId === selectedCourse) ||
      (s.enrolledCourses || []).includes(selectedCourse);
    return matchesSearch && isEnrolledInCourse;
  });

  const openEval = (stu) => {
    setEvalStudent(stu);
    setGpaInput(stu.gpa || '4.7');
    setRemarkInput(stu.facultyRemark || 'Consistent participation and strong problem-solving.');
  };

  const handleSaveEval = (e) => {
    e.preventDefault();
    if (!evalStudent) return;
    updateUserRecord(evalStudent.id, {
      gpa: gpaInput,
      facultyRemark: remarkInput
    });
    setToastMsg(`Saved performance evaluation for ${evalStudent.name}.`);
    setTimeout(() => setToastMsg(''), 3000);
    setEvalStudent(null);
  };

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <Users size={18} color="var(--electric-violet)" />
            <span>Enrolled Scholars & Evaluation</span>
          </div>
          <h1 className="page-title">
            Manage Enrolled <span className="gradient-text">Students</span>
          </h1>
          <p className="page-subtitle">
            Inspect student progress, attendance compliance, quiz averages, and record faculty performance evaluations.
          </p>
        </div>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="portal-toolbar">
        <div className="portal-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search students by name, ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="portal-select"
          style={{ width: 'auto', minWidth: '220px' }}
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
        >
          <option value="All">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      <div className="glass-panel portal-card">
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Scholar</th>
                <th>Branch & Sem</th>
                <th>Attendance</th>
                <th>Quiz Avg</th>
                <th>GPA</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((stu) => {
                const stuAtt = attendance.filter((a) => a.studentId === stu.id || a.studentName === stu.name);
                const pres = stuAtt.filter((a) => a.status === 'Present').length;
                const attPct = stuAtt.length > 0 ? Math.round((pres / stuAtt.length) * 100) : 100;
                const stuQuizzes = quizSubmissions.filter((q) => q.studentId === stu.id || q.studentName === stu.name);
                const quizAvg =
                  stuQuizzes.length > 0
                    ? Math.round(stuQuizzes.reduce((acc, q) => acc + q.score, 0) / stuQuizzes.length)
                    : 85;

                return (
                  <tr key={stu.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={stu.avatar}
                          alt={stu.name}
                          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700 }}>{stu.name}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Mail size={11} /> {stu.studentId} • {stu.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem' }}>{stu.branch}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{stu.semester}</div>
                    </td>
                    <td style={{ minWidth: '130px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: attPct >= 75 ? 'var(--emerald-accent)' : 'var(--rose-accent)' }}>
                        {attPct}%
                      </div>
                      <ProgressBar progress={attPct} height={5} />
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--cyan-accent)' }}>{quizAvg}%</td>
                    <td style={{ fontWeight: 800 }}>{stu.gpa || '4.6'}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => openEval(stu)}
                        className="glass-btn"
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      >
                        <Award size={14} color="#FBBF24" />
                        <span>Evaluate</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!evalStudent} onClose={() => setEvalStudent(null)} maxWidth="480px">
        {evalStudent && (
          <form onSubmit={handleSaveEval} className="portal-form-grid">
            <div className="portal-field full">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Evaluate Student Performance</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {evalStudent.name} ({evalStudent.studentId})
              </p>
            </div>
            <div className="portal-field full">
              <label>Updated GPA (Scale 5.0)</label>
              <input className="portal-input" value={gpaInput} onChange={(e) => setGpaInput(e.target.value)} />
            </div>
            <div className="portal-field full">
              <label>Faculty Performance Remarks</label>
              <textarea rows={3} className="portal-textarea" value={remarkInput} onChange={(e) => setRemarkInput(e.target.value)} />
            </div>
            <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setEvalStudent(null)} className="glass-btn">Cancel</button>
              <button type="submit" className="gradient-border-btn">Save Evaluation</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
