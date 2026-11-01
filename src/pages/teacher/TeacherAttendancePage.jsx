import React, { useState } from 'react';
import { QrCode, Plus, CalendarCheck, Power, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import QRCodeDisplay from '../../components/qr/QRCodeDisplay';
import '../PortalShared.css';

export default function TeacherAttendancePage() {
  const { user } = useAuth();
  const { courses } = useCourses();
  const {           
    students,
    attendance,
    qrCodes,
    createQRCode,
    toggleQRCodeStatus,
    deleteQRCode,
    markManualAttendance
  } = useLms();

  const [courseId, setCourseId] = useState(courses[0]?.id || 'java-programming');
  const [sessionTitle, setSessionTitle] = useState('Lecture: Core Architecture & Lab');
  const [expiryMinutes, setExpiryMinutes] = useState('30');

  const [manualStudentId, setManualStudentId] = useState(students[0]?.id || '');
  const [manualStatus, setManualStatus] = useState('Present');
  const [toastMsg, setToastMsg] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleGenerateQR = (e) => {
    e.preventDefault();
    const created = createQRCode({
      type: 'attendance',
      courseId,
      title: sessionTitle.trim() || 'Live Attendance Session',
      createdBy: user?.name || 'Dr. Arvind Sharma',
      expiryMinutes: Number(expiryMinutes) || 30
    });
    notify(`Generated live Attendance QR code: ${created.code}`);
  };

  const handleManualMark = (e) => {
    e.preventDefault();
    if (!manualStudentId) return;
    markManualAttendance({
      studentId: manualStudentId,
      courseId,
      sessionTitle: sessionTitle.trim() || 'Faculty Roll Call',
      status: manualStatus
    });
    notify(`Recorded ${manualStatus} attendance manually.`);
  };

  const attendanceQrs = qrCodes.filter((q) => q.type === 'attendance');

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <QrCode size={18} color="var(--cyan-accent)" />
            <span>Live QR Attendance Generator</span>
          </div>
          <h1 className="page-title">
            Attendance & <span className="gradient-text">QR Sessions</span>
          </h1>
          <p className="page-subtitle">
            Generate time-bound attendance QR codes for live classes, preview or download PNGs, and manage manual attendance logs.
          </p>
        </div>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Generator & Manual Roll Call */}
      <div className="portal-two-col">
        <form onSubmit={handleGenerateQR} className="glass-panel portal-card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Generate Attendance QR Code</h2>
          <div className="portal-form-grid">
            <div className="portal-field full">
              <label>Course</label>
              <select className="portal-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div className="portal-field">
              <label>Session / Lecture Title</label>
              <input className="portal-input" required value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} />
            </div>
            <div className="portal-field">
              <label>Valid For (Minutes)</label>
              <select className="portal-select" value={expiryMinutes} onChange={(e) => setExpiryMinutes(e.target.value)}>
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes</option>
                <option value="60">1 Hour</option>
                <option value="1440">24 Hours</option>
                <option value="10080">7 Days (Demo)</option>
              </select>
            </div>
          </div>
          <button type="submit" className="gradient-border-btn" style={{ width: 'fit-content' }}>
            <Plus size={16} />
            <span>Generate Attendance QR</span>
          </button>
        </form>

        <form onSubmit={handleManualMark} className="glass-panel portal-card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Manual Roll Call</h2>
          <div className="portal-field">
            <label>Select Student</label>
            <select className="portal-select" value={manualStudentId} onChange={(e) => setManualStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label>Status</label>
            <select className="portal-select" value={manualStatus} onChange={(e) => setManualStatus(e.target.value)}>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
          <button type="submit" className="glass-btn" style={{ width: 'fit-content' }}>
            <CalendarCheck size={16} color="var(--emerald-accent)" />
            <span>Record Attendance</span>
          </button>
        </form>
      </div>

      {/* Generated QR Cards */}
      <div className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Generated Attendance QR Codes ({attendanceQrs.length})</h2>
        <div className="portal-equal-grid">
          {attendanceQrs.map((qr) => (
            <div key={qr.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <QRCodeDisplay
                value={`LEARNSPHERE|ATT|${qr.code}|${qr.courseId}`}
                codeLabel={qr.code}
                title={qr.title}
                subtitle={`${qr.courseTitle} • Scans: ${qr.scansCount || 0}`}
                expiresAt={qr.expiresAt}
                isActive={qr.isActive}
                downloadFilename={`${qr.code}.png`}
              />
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => toggleQRCodeStatus(qr.id)}
                  className="glass-btn"
                  style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                >
                  <Power size={13} />
                  <span>{qr.isActive ? 'Deactivate' : 'Reactivate'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteQRCode(qr.id)}
                  className="glass-btn"
                  style={{ padding: '6px 12px', fontSize: '0.76rem', color: 'var(--rose-accent)' }}
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Attendance Records */}
      <div className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Recent Attendance Log ({attendance.length})</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Session</th>
                <th>Date & Time</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.slice(0, 12).map((rec) => (
                <tr key={rec.id}>
                  <td style={{ fontWeight: 700 }}>{rec.studentName}</td>
                  <td>{rec.courseTitle}</td>
                  <td>{rec.sessionTitle}</td>
                  <td>{rec.date} • {rec.timestamp}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--cyan-accent)' }}>
                    {rec.method}
                  </td>
                  <td>
                    <span className={`pill-badge ${rec.status === 'Present' ? 'badge-positive' : rec.status === 'Late' ? 'badge-warning' : 'badge-danger'}`}>
                      {rec.status}
                    </span>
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
// m