import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Lock, CheckCircle2, Printer, ArrowRight, ShieldCheck, QrCode } from 'lucide-react';
import { useCourses } from '../context/CourseContext';
import { useAuth } from '../context/AuthContext';
import CertificateModal from '../components/certificate/CertificateModal';
import ProgressBar from '../components/common/ProgressBar';
import QRCodeDisplay from '../components/qr/QRCodeDisplay';
import Modal from '../components/common/Modal';
import './PortalShared.css';

export default function CertificatesPage() {
  const { enrolledCourses } = useCourses();
  const { user } = useAuth();
  const [selectedCertCourse, setSelectedCertCourse] = useState(null);
  const [verifyCourse, setVerifyCourse] = useState(null);

  const earned = enrolledCourses.filter((c) => c.stats.isCompleted);
  const inProgress = enrolledCourses.filter((c) => !c.stats.isCompleted);

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <Award size={18} color="#FBBF24" />
            <span>Verifiable Academic Credentials</span>
          </div>
          <h1 className="page-title">
            Certificates & <span className="gradient-text">Credentials</span>
          </h1>
          <p className="page-subtitle">
            Complete 100% of lessons in any enrolled course to unlock your cryptographic LearnSphere certificate with printable layout and QR verification.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="glass-panel" style={{ padding: '12px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FBBF24' }}>{earned.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Unlocked</div>
          </div>
          <div className="glass-panel" style={{ padding: '12px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--cyan-accent)' }}>{inProgress.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>In Progress</div>
          </div>
        </div>
      </div>

      {/* Unlocked Certificates */}
      <div className="glass-panel portal-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={19} color="var(--emerald-accent)" />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Earned Certificates ({earned.length})</h2>
        </div>

        {earned.length === 0 ? (
          <div style={{ padding: '24px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px dashed var(--card-border)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '12px' }}>
              You haven't completed 100% of a course yet. Finish all lessons in one of your enrolled courses below to unlock your certificate!
            </p>
            <Link to="/my-courses" className="gradient-border-btn" style={{ padding: '9px 18px', fontSize: '0.86rem' }}>
              <span>Go to My Courses</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="portal-equal-grid">
            {earned.map((course) => (
              <div
                key={course.id}
                className="glass-panel glass-panel-hover"
                style={{
                  padding: '22px',
                  borderColor: 'rgba(251, 191, 36, 0.4)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill-badge badge-positive">
                    <CheckCircle2 size={12} /> 100% Completed
                  </span>
                  <Award size={22} color="#FBBF24" />
                </div>

                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{course.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Recipient: {user?.name} • Instructor: {course.instructor?.name || course.instructor}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: 'auto' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedCertCourse(course)}
                    className="gradient-border-btn"
                    style={{ flex: 1, justifyContent: 'center', padding: '9px 14px', fontSize: '0.84rem' }}
                  >
                    <Printer size={15} />
                    <span>View / Print</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyCourse(course)}
                    className="glass-btn"
                    style={{ padding: '9px 14px', fontSize: '0.84rem' }}
                  >
                    <QrCode size={15} />
                    <span>Verify QR</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* In-Progress Courses */}
      <div className="glass-panel portal-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lock size={18} color="var(--electric-violet)" />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Upcoming Certificates (In Progress)</h2>
        </div>

        <div className="portal-equal-grid">
          {inProgress.map((course) => (
            <div key={course.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill-badge badge-purple">{course.category}</span>
                <span style={{ fontWeight: 800, color: 'var(--cyan-accent)', fontSize: '0.9rem' }}>
                  {course.stats.progress}%
                </span>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{course.title}</h3>

              <ProgressBar progress={course.stats.progress} height={7} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <span>{course.stats.completedLessons} / {course.stats.totalLessons} lessons done</span>
                <Link to={`/learn/${course.id}`} style={{ color: 'var(--cyan-accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Continue <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <CertificateModal
        isOpen={!!selectedCertCourse}
        onClose={() => setSelectedCertCourse(null)}
        course={selectedCertCourse}
      />

      <Modal isOpen={!!verifyCourse} onClose={() => setVerifyCourse(null)} maxWidth="420px">
        {verifyCourse && (
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>
              Certificate Verification QR
            </h3>
            <QRCodeDisplay
              value={`LEARNSPHERE|CERT|${user?.studentId || 'STU'}|${verifyCourse.id}`}
              codeLabel={`CERT-${verifyCourse.id.slice(0, 6).toUpperCase()}`}
              title={verifyCourse.title}
              subtitle={`Verified Credential for ${user?.name}`}
              downloadFilename={`${verifyCourse.id}-certificate-qr.png`}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
