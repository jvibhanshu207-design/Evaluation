import React, { useState, useCallback } from 'react';
import { QrCode, Plus, Power, Trash2, ScanLine, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import QRCodeDisplay from '../../components/qr/QRCodeDisplay';
import QRScannerModal from '../../components/qr/QRScannerModal';
import '../PortalShared.css';

export default function AdminQRManagementPage() {
  const { user } = useAuth();
  const { courses } = useCourses();
  const { qrCodes, createQRCode, toggleQRCodeStatus, deleteQRCode, resolveQRCode } = useLms();

  const [qrType, setQrType] = useState('course');
  const [courseId, setCourseId] = useState(courses[0]?.id || 'java-programming');
  const [title, setTitle] = useState('Official Course Syllabus & Enrollment QR');
  const [expiryMinutes, setExpiryMinutes] = useState('60');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    const created = createQRCode({
      type: qrType,
      courseId,
      title: title.trim() || 'LearnSphere QR Code',
      createdBy: user?.name || 'Dr. Sarah Vance',
      expiryMinutes: qrType === 'attendance' ? Number(expiryMinutes) || 60 : 0
    });
    setToastMsg(`Generated ${qrType.toUpperCase()} QR code: ${created.code}`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleResolve = useCallback(
    (code) => resolveQRCode(code, user),
    [resolveQRCode, user]
  );

  const sampleCodes = qrCodes.slice(0, 4).map((q) => ({
    code: q.code,
    label: `${q.code} (${q.type})`
  }));

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <QrCode size={18} color="var(--cyan-accent)" />
            <span>Central QR Code Registry</span>
          </div>
          <h1 className="page-title">
            QR Code <span className="gradient-text">Management</span>
          </h1>
          <p className="page-subtitle">
            Create, preview, download, revoke, and verify both Course Information QR codes and Attendance Check-In QR codes.
          </p>
        </div>

        <button type="button" onClick={() => setScannerOpen(true)} className="gradient-border-btn">
          <ScanLine size={17} />
          <span>Test QR Verification</span>
        </button>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <form onSubmit={handleCreate} className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Create New QR Code</h2>
        <div className="portal-form-grid">
          <div className="portal-field">
            <label>QR Type</label>
            <select
              className="portal-select"
              value={qrType}
              onChange={(e) => {
                const next = e.target.value;
                setQrType(next);
                setTitle(
                  next === 'course'
                    ? 'Official Course Syllabus & Enrollment QR'
                    : 'Live Lecture Attendance Session'
                );
              }}
            >
              <option value="course">Course Information QR</option>
              <option value="attendance">Attendance Check-In QR</option>
            </select>
          </div>
          <div className="portal-field">
            <label>Course</label>
            <select className="portal-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label>Label / Session Title</label>
            <input className="portal-input" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          {qrType === 'attendance' && (
            <div className="portal-field">
              <label>Expiry (Minutes)</label>
              <input type="number" className="portal-input" value={expiryMinutes} onChange={(e) => setExpiryMinutes(e.target.value)} />
            </div>
          )}
        </div>
        <button type="submit" className="gradient-border-btn" style={{ width: 'fit-content' }}>
          <Plus size={16} />
          <span>Generate QR Code</span>
        </button>
      </form>

      <div className="portal-equal-grid">
        {qrCodes.map((qr) => (
          <div key={qr.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <QRCodeDisplay
              value={`LEARNSPHERE|${qr.type === 'attendance' ? 'ATT' : 'CRS'}|${qr.code}|${qr.courseId}`}
              codeLabel={qr.code}
              title={qr.title}
              subtitle={`${qr.courseTitle} • ${qr.type.toUpperCase()} • Scans: ${qr.scansCount || 0}`}
              expiresAt={qr.expiresAt}
              isActive={qr.isActive}
              downloadFilename={`${qr.code}.png`}
            />
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <button type="button" onClick={() => toggleQRCodeStatus(qr.id)} className="glass-btn" style={{ padding: '6px 12px', fontSize: '0.76rem' }}>
                <Power size={13} />
                <span>{qr.isActive ? 'Disable' : 'Enable'}</span>
              </button>
              <button type="button" onClick={() => deleteQRCode(qr.id)} className="glass-btn" style={{ padding: '6px 12px', fontSize: '0.76rem', color: 'var(--rose-accent)' }}>
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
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
