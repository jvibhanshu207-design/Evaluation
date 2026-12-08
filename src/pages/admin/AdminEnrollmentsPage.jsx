import React, { useState } from 'react';
import { GraduationCap, Plus, Trash2, CheckCircle2, DollarSign } from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import '../PortalShared.css';

export default function AdminEnrollmentsPage() {
  const { courses } = useCourses();
  const { students, enrollments, addEnrollmentRecord, removeEnrollmentRecord } = useLms();

  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [toastMsg, setToastMsg] = useState('');

  const handleEnroll = (e) => {
    e.preventDefault();
    if (!studentId || !courseId) return;
    const res = addEnrollmentRecord({ studentId, courseId });
    if (res) {
      setToastMsg(`Enrolled ${res.studentName} in ${res.courseTitle}.`);
    } else {
      setToastMsg('Student is already enrolled in that course.');
    }
    setTimeout(() => setToastMsg(''), 3000);
  };

  const totalRev = enrollments.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <GraduationCap size={18} color="var(--cyan-accent)" />
            <span>Enrollment & Billing Ledger</span>
          </div>
          <h1 className="page-title">
            Enrollment <span className="gradient-text">Management</span>
          </h1>
          <p className="page-subtitle">
            Assign students to courses, monitor tuition receipts, and manage active cohort enrollments.
          </p>
        </div>
        <div className="glass-panel" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <DollarSign size={20} color="#FBBF24" />
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FBBF24' }}>${totalRev.toFixed(2)}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{enrollments.length} Active Enrollments</div>
          </div>
        </div>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--cyan-accent)', color: 'var(--cyan-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <form onSubmit={handleEnroll} className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Manual Course Enrollment</h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="portal-field" style={{ flex: 1, minWidth: '220px' }}>
            <label>Student</label>
            <select className="portal-select" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
              ))}
            </select>
          </div>
          <div className="portal-field" style={{ flex: 1, minWidth: '220px' }}>
            <label>Course</label>
            <select className="portal-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title} (${Number(c.price || 49.99).toFixed(2)})</option>
              ))}
            </select>
          </div>
          <button type="submit" className="gradient-border-btn">
            <Plus size={16} />
            <span>Enroll Student</span>
          </button>
        </div>
      </form>

      <div className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>All Enrollments ({enrollments.length})</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Enrolled Date</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e) => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 700 }}>{e.studentName}</td>
                  <td>{e.courseTitle}</td>
                  <td>{e.enrolledAt}</td>
                  <td style={{ color: 'var(--emerald-accent)', fontWeight: 700 }}>${Number(e.amount || 0).toFixed(2)}</td>
                  <td><span className="pill-badge badge-positive">{e.status}</span></td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeEnrollmentRecord(e.id)}
                      className="portal-icon-btn danger"
                      title="Remove enrollment"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
