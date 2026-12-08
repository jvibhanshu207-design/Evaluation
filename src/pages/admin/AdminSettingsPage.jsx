import React, { useState } from 'react';
import { Settings, Save, RotateCcw, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { resetDemoData } from '../../utils/storage';
import '../PortalShared.css';

export default function AdminSettingsPage() {
  const { platformSettings, updatePlatformSettings } = useLms();

  const [platformName, setPlatformName] = useState(platformSettings.platformName);
  const [tagline, setTagline] = useState(platformSettings.tagline);
  const [institutionName, setInstitutionName] = useState(platformSettings.institutionName);
  const [academicTerm, setAcademicTerm] = useState(platformSettings.academicTerm);
  const [defaultQrExpiryMinutes, setDefaultQrExpiryMinutes] = useState(String(platformSettings.defaultQrExpiryMinutes || 30));
  const [allowSelfEnrollment, setAllowSelfEnrollment] = useState(Boolean(platformSettings.allowSelfEnrollment));
  const [maintenanceMode, setMaintenanceMode] = useState(Boolean(platformSettings.maintenanceMode));
  const [supportEmail, setSupportEmail] = useState(platformSettings.supportEmail || 'support@learnsphere.edu');
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updatePlatformSettings({
      platformName,
      tagline,
      institutionName,
      academicTerm,
      defaultQrExpiryMinutes: Number(defaultQrExpiryMinutes) || 30,
      allowSelfEnrollment,
      maintenanceMode,
      supportEmail
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleResetAll = () => {
    if (window.confirm('Reset all LearnSphere demo data (students, teachers, courses, QR codes, attendance, assignments) to initial defaults?')) {
      resetDemoData();
      window.location.reload();
    }
  };

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <Settings size={18} color="var(--electric-violet)" />
            <span>System Configuration</span>
          </div>
          <h1 className="page-title">
            Platform <span className="gradient-text">Settings</span>
          </h1>
          <p className="page-subtitle">
            Configure institutional identity, QR attendance expiration policies, enrollment rules, and demo state management.
          </p>
        </div>
      </div>

      {savedToast && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>Platform settings saved to local persistence!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>General & Governance Settings</h2>
        <div className="portal-form-grid">
          <div className="portal-field">
            <label>Platform Name</label>
            <input className="portal-input" value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Brand Tagline</label>
            <input className="portal-input" value={tagline} onChange={(e) => setTagline(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Institution Name</label>
            <input className="portal-input" value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Active Academic Term</label>
            <input className="portal-input" value={academicTerm} onChange={(e) => setAcademicTerm(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Default Attendance QR Validity (Minutes)</label>
            <input type="number" className="portal-input" value={defaultQrExpiryMinutes} onChange={(e) => setDefaultQrExpiryMinutes(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Support Contact Email</label>
            <input type="email" className="portal-input" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={allowSelfEnrollment}
              onChange={(e) => setAllowSelfEnrollment(e.target.checked)}
              style={{ accentColor: 'var(--cyan-accent)', width: '16px', height: '16px' }}
            />
            <span>Allow students to self-enroll in catalog courses</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              style={{ accentColor: 'var(--rose-accent)', width: '16px', height: '16px' }}
            />
            <span>Enable Maintenance Notice Banner across portals</span>
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '10px', paddingTop: '16px', borderTop: '1px solid var(--card-border)' }}>
          <button type="button" onClick={handleResetAll} className="glass-btn" style={{ color: 'var(--rose-accent)', borderColor: 'rgba(244, 63, 94, 0.35)' }}>
            <RotateCcw size={15} />
            <span>Reset All Demo Data</span>
          </button>

          <button type="submit" className="gradient-border-btn">
            <Save size={16} />
            <span>Save Platform Settings</span>
          </button>
        </div>
      </form>

      <div className="glass-panel portal-card" style={{ borderColor: 'rgba(251, 191, 36, 0.35)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FBBF24', fontWeight: 700 }}>
          <ShieldAlert size={18} />
          <span>Capstone Demo Architecture Note</span>
        </div>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          LearnSphere currently runs in a self-contained frontend demonstration mode backed by browser <code>localStorage</code>. Role-based authentication, QR validation, course creation, grading, and analytics persist locally across refreshes and can be reset anytime above.
        </p>
      </div>
    </div>
  );
}
