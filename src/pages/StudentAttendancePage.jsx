import React, { useState, useMemo, useCallback } from 'react';
import {
  QrCode,
  CalendarCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
  ScanLine
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCourses } from '../context/CourseContext';
import { useLms } from '../context/LmsContext';
import StatCard from '../components/common/StatCard';
import ProgressBar from '../components/common/ProgressBar';
import QRScannerModal from '../components/qr/QRScannerModal';
import EmptyState from '../components/common/EmptyState';
import './PortalShared.css';

export default function StudentAttendancePage() {
  const { user } = useAuth();
  const { enrolledCourses } = useCourses();
  const { attendance, qrCodes, resolveQRCode } = useLms();
  const [scannerOpen, setScannerOpen] = useState(false);

  const studentRecords = useMemo(() => {
    return attendance.filter(
      (a) => a.studentId === user?.id || a.studentName === user?.name
    );
  }, [attendance, user]);

  const presentCount = studentRecords.filter((r) => r.status === 'Present').length;
  const lateCount = studentRecords.filter((r) => r.status === 'Late').length;
  const absentCount = studentRecords.filter((r) => r.status === 'Absent').length;
  const totalCount = studentRecords.length;
  const attendancePct = totalCount > 0 ? Math.round(((presentCount + lateCount * 0.5) / totalCount) * 100) : 100;

  const sampleCodes = useMemo(() => {
    const list = qrCodes.slice(0, 4).map((q) => ({
      code: q.code,
      label: `${q.code} (${q.type === 'course' ? 'Course QR' : q.expiresAt && Date.now() > new Date(q.expiresAt).getTime() ? 'Expired' : 'Live'})`
    }));
    list.push({ code: 'INVALID-999', label: 'INVALID-999 (Test Error)' });
    return list;
  }, [qrCodes]);

  const handleResolve = useCallback(
    (code) => resolveQRCode(code, user),
    [resolveQRCode, user]
  );

  return (
    <div className="portal-page">
      {/* Banner */}
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <QrCode size={18} color="var(--cyan-accent)" />
            <span>QR Attendance & Presence Tracker</span>
          </div>
          <h1 className="page-title">
            Attendance & <span className="gradient-text">QR Check-In</span>
          </h1>
          <p className="page-subtitle">
            Scan live instructor QR codes or enter session codes manually to verify your class attendance and view course-wise presence analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="gradient-border-btn"
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          <ScanLine size={18} />
          <span>Scan / Enter QR Code</span>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="portal-stats-grid">
        <StatCard
          title="Attendance Rate"
          value={`${attendancePct}%`}
          subtext={`${presentCount} present out of ${totalCount} sessions`}
          isCircular={true}
          circularProgress={attendancePct}
          colorTheme="emerald"
        />
        <StatCard
          title="Sessions Present"
          value={presentCount}
          subtext="Verified QR & faculty logs"
          icon={CheckCircle2}
          colorTheme="cyan"
          badge="Eligible for Exams"
          badgeType="positive"
        />
        <StatCard
          title="Late Check-Ins"
          value={lateCount}
          subtext="Counted at 50% weight"
          icon={Clock}
          colorTheme="amber"
        />
        <StatCard
          title="Missed Sessions"
          value={absentCount}
          subtext="Maintain ≥75% requirement"
          icon={XCircle}
          colorTheme="pink"
        />
      </div>

      {/* Course-wise Breakdown + Quick Active QR Codes */}
      <div className="portal-two-col">
        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Course-Wise Attendance Breakdown
            </h2>
            <span className="pill-badge badge-cyan">{enrolledCourses.length} Courses</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {enrolledCourses.map((course) => {
              const recs = studentRecords.filter((r) => r.courseId === course.id);
              const pres = recs.filter((r) => r.status === 'Present').length;
              const pct = recs.length > 0 ? Math.round((pres / recs.length) * 100) : 100;
              return (
                <div key={course.id} style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: 700 }}>{course.title}</span>
                    <span style={{ color: pct >= 75 ? 'var(--emerald-accent)' : 'var(--rose-accent)', fontWeight: 800 }}>
                      {pct}% ({pres}/{recs.length || 1} sessions)
                    </span>
                  </div>
                  <ProgressBar
                    progress={pct}
                    height={8}
                    colorGradient={
                      pct >= 75
                        ? 'linear-gradient(90deg, #10B981, #22D3EE)'
                        : 'linear-gradient(90deg, #FB7185, #F59E0B)'
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--cyan-accent)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Live Session Codes</h2>
          </div>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
            Active QR codes generated by your instructors for instant check-in or course verification:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {qrCodes.filter((q) => q.isActive).slice(0, 4).map((q) => {
              const expired = q.expiresAt && Date.now() > new Date(q.expiresAt).getTime();
              return (
                <div
                  key={q.id}
                  style={{
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {q.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {q.code} • {q.type.toUpperCase()}
                    </div>
                  </div>
                  <span className={`pill-badge ${expired ? 'badge-danger' : 'badge-positive'}`} style={{ fontSize: '0.7rem' }}>
                    {expired ? 'Expired' : 'Active'}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="glass-btn"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <QrCode size={16} />
            <span>Open QR Scanner / Check-In</span>
          </button>
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="glass-panel portal-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarCheck size={18} color="var(--electric-violet)" />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Attendance History Log</h2>
        </div>

        {studentRecords.length === 0 ? (
          <EmptyState
            title="No Attendance Records Yet"
            description="Scan your first class QR code to record your attendance."
            actionText="Check In Now"
            onAction={() => setScannerOpen(true)}
          />
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Course</th>
                  <th>Session</th>
                  <th>Method / Code</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {studentRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td>{rec.date}</td>
                    <td style={{ fontWeight: 600 }}>{rec.courseTitle}</td>
                    <td>{rec.sessionTitle}</td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--cyan-accent)' }}>
                        {rec.method} ({rec.qrCode})
                      </span>
                    </td>
                    <td>{rec.timestamp}</td>
                    <td>
                      <span
                        className={`pill-badge ${
                          rec.status === 'Present'
                            ? 'badge-positive'
                            : rec.status === 'Late'
                            ? 'badge-warning'
                            : 'badge-danger'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onResolveCode={handleResolve}
        sampleCodes={sampleCodes}
      />
    </div>
  );
}
