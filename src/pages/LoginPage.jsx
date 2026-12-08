import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  GraduationCap,
  BookOpenCheck,
  ShieldCheck,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Sun,
  Moon,
  Eye,
  EyeOff,
  QrCode,
  Compass,
  AlertCircle,
  PlayCircle,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { DEMO_ACCOUNTS } from '../utils/storage';
import { sound } from '../utils/sound';
import Logo from '../components/common/Logo';
import OrbitalSpaceBackground from '../components/common/OrbitalSpaceBackground';
import { getHomeRouteForRole } from '../components/auth/ProtectedRoute';
import './LoginPage.css';

const CURRENT_YEAR = new Date().getFullYear();

const ROLE_CONFIG = {
  student: {
    key: 'student',
    label: 'Student Portal',
    shortLabel: 'Student',
    subtitle: 'Courses, videos, quizzes, QR attendance & certificates',
    icon: GraduationCap,
    accent: '#22D3EE',
    accentBg: 'rgba(34, 211, 238, 0.16)',
    loginPath: '/login/student',
    dashboardPath: '/dashboard'
  },
  teacher: {
    key: 'teacher',
    label: 'Teacher Portal',
    shortLabel: 'Teacher',
    subtitle: 'Manage courses, grade work, launch quizzes & QR sessions',
    icon: BookOpenCheck,
    accent: '#34D399',
    accentBg: 'rgba(52, 211, 153, 0.16)',
    loginPath: '/login/teacher',
    dashboardPath: '/teacher'
  },
  admin: {
    key: 'admin',
    label: 'Admin Portal',
    shortLabel: 'Admin',
    subtitle: 'Full governance: users, revenue analytics, QR & settings',
    icon: ShieldCheck,
    accent: '#F472B6',
    accentBg: 'rgba(244, 114, 182, 0.16)',
    loginPath: '/login/admin',
    dashboardPath: '/admin'
  }
};

export default function LoginPage({ lockedRole = null, onReplayIntro }) {
  const initialRole = lockedRole || 'student';
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [email, setEmail] = useState(DEMO_ACCOUNTS[initialRole].email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[initialRole].password);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Orbit runs continuously until the user interacts (or user manually toggles)
  const [hasInteracted, setHasInteracted] = useState(false);
  const [manualOrbitOverride, setManualOrbitOverride] = useState(null);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  const { login, loginAsRole, isAuthenticated, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Sync credentials when lockedRole prop changes across routes
  useEffect(() => {
    const roleKey = lockedRole || 'student';
    setSelectedRole(roleKey);
    setEmail(DEMO_ACCOUNTS[roleKey].email);
    setPassword(DEMO_ACCOUNTS[roleKey].password);
    setErrorMsg('');
  }, [lockedRole]);

  // Stop ambient space music on unmount
  useEffect(() => {
    return () => {
      sound.stopAmbientSpace();
    };
  }, []);

  const isOrbitPaused =
    manualOrbitOverride !== null ? manualOrbitOverride : hasInteracted;

  const markInteracted = () => {
    if (!hasInteracted) setHasInteracted(true);
  };

  const handleToggleAmbient = () => {
    sound.playClick();
    if (ambientPlaying) {
      sound.stopAmbientSpace();
      setAmbientPlaying(false);
    } else {
      sound.setMuted(false);
      const started = sound.startAmbientSpace();
      setAmbientPlaying(Boolean(started));
    }
  };

  const handleSelectRole = (roleKey) => {
    markInteracted();
    sound.playClick();
    if (lockedRole && lockedRole !== roleKey) {
      navigate(ROLE_CONFIG[roleKey].loginPath);
      return;
    }
    setSelectedRole(roleKey);
    setEmail(DEMO_ACCOUNTS[roleKey].email);
    setPassword(DEMO_ACCOUNTS[roleKey].password);
    setErrorMsg('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    markInteracted();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = login(email, password, lockedRole || selectedRole);
      setIsLoading(false);

      if (!res.success) {
        setErrorMsg(res.error);
        return;
      }

      sound.stopAmbientSpace();
      sound.playSuccess();
      navigate(getHomeRouteForRole(res.user.role));
    }, 280);
  };

  const handleQuickDemo = (roleKey) => {
    markInteracted();
    sound.stopAmbientSpace();
    sound.playSuccess();
    const res = loginAsRole(roleKey);
    navigate(getHomeRouteForRole(res.user.role));
  };

  const activeCfg = ROLE_CONFIG[selectedRole];
  const ActiveIcon = activeCfg.icon;

  return (
    <div
      className="portal-login-shell"
      onPointerDown={markInteracted}
      onKeyDown={markInteracted}
    >
      {/* Continuous Animated Orbital Space Background */}
      <OrbitalSpaceBackground isPaused={isOrbitPaused} />

      {/* Top Navigation & Controls */}
      <header className="portal-topbar">
        <div className="portal-brand-stack">
          <Logo size="md" to="/" />
          <span className="portal-tagline-pill">Learn. Explore. Grow.</span>
        </div>

        <div className="portal-topbar-controls" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setManualOrbitOverride((prev) => !(prev ?? hasInteracted))}
            className={`portal-control-pill ${!isOrbitPaused ? 'active' : ''}`}
            title={isOrbitPaused ? 'Resume orbital animation' : 'Pause orbital animation'}
          >
            {isOrbitPaused ? <Play size={14} /> : <Pause size={14} />}
            <span>{isOrbitPaused ? 'Resume Orbit' : 'Orbit Live'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAmbient}
            className={`portal-control-pill ${ambientPlaying ? 'active' : ''}`}
            title="Toggle subtle cosmic ambient sound"
          >
            {ambientPlaying ? <Volume2 size={14} color="var(--cyan-accent)" /> : <VolumeX size={14} />}
            <span>{ambientPlaying ? 'Sound On' : 'Ambient Audio'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="portal-control-pill"
            aria-label="Toggle color theme"
          >
            {isDark ? <Sun size={14} color="#FBBF24" /> : <Moon size={14} color="#8B5CF6" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="portal-control-pill"
            >
              <PlayCircle size={14} color="var(--electric-violet)" />
              <span>Cinematic Intro</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Split Portal Entry */}
      <main className="portal-main-grid">
        {/* Left: Brand Story + Interactive 3-Portal Selector */}
        <section className="portal-hero-col">
          <div className="portal-eyebrow">
            <Sparkles size={14} />
            <span>
              {lockedRole
                ? `Dedicated ${activeCfg.label}`
                : 'Intelligent EdTech Ecosystem • Capstone Edition'}
            </span>
          </div>

          <h1 className="portal-hero-title">
            Your Learning Universe,{' '}
            <span className="gradient-text">In One Orbit.</span>
          </h1>

          <p className="portal-hero-desc">
            Select your portal to enter LearnSphere — uniting interactive video classrooms, real-time QR attendance verification, adaptive quizzes, faculty grading, and full institutional analytics.
          </p>

          {/* Interactive Role Buttons for Student, Teacher, Admin */}
          <div className="portal-role-cards" role="tablist" aria-label="Select Portal Role">
            {(['student', 'teacher', 'admin']).map((roleKey) => {
              const cfg = ROLE_CONFIG[roleKey];
              const Icon = cfg.icon;
              const isSelected = selectedRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectRole(roleKey)}
                  className={`portal-role-btn ${roleKey} ${isSelected ? 'selected' : ''}`}
                >
                  <div
                    className="portal-role-icon"
                    style={{ background: cfg.accentBg, color: cfg.accent }}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="portal-role-name">{cfg.label}</div>
                  <div className="portal-role-sub">{cfg.subtitle}</div>
                </button>
              );
            })}
          </div>

          {/* Quick Platform Highlights & Showcase Link */}
          <div className="portal-features-strip">
            <span className="portal-feature-chip">
              <QrCode size={14} color="var(--cyan-accent)" />
              Live QR Attendance & Course Info
            </span>
            <span className="portal-feature-chip">
              <GraduationCap size={14} color="var(--electric-violet)" />
              3 Role-Based Portals
            </span>
            <Link to="/showcase" className="portal-feature-chip" style={{ color: 'var(--cyan-accent)' }}>
              <Compass size={14} />
              <span>Preview Course Showcase</span>
              <ExternalLink size={12} />
            </Link>
          </div>

          {isAuthenticated && user && (
            <div
              className="glass-panel"
              style={{
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                borderColor: 'rgba(52, 211, 153, 0.35)'
              }}
            >
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Signed in as <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong> ({user.role})
              </span>
              <button
                type="button"
                onClick={() => navigate(getHomeRouteForRole(user.role))}
                className="gradient-border-btn"
                style={{ padding: '7px 14px', fontSize: '0.8rem' }}
              >
                <span>Resume Portal</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </section>

        {/* Right: Glassmorphic Login Form Card */}
        <section className="glass-panel animate-modal-pop portal-auth-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '13px',
                  background: activeCfg.accentBg,
                  border: `1px solid ${activeCfg.accent}55`,
                  color: activeCfg.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ActiveIcon size={22} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                  {activeCfg.label} Sign In
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Demo authentication with role-based access
                </p>
              </div>
            </div>

            {!lockedRole && (
              <Link
                to={activeCfg.loginPath}
                style={{ fontSize: '0.75rem', color: 'var(--cyan-accent)', fontWeight: 600 }}
                title={`Open standalone ${activeCfg.label} login URL`}
              >
                Direct URL ↗
              </Link>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              style={{
                marginBottom: '16px',
                padding: '11px 14px',
                borderRadius: '12px',
                background: 'rgba(244, 63, 94, 0.14)',
                border: '1px solid rgba(244, 63, 94, 0.35)',
                color: 'var(--rose-accent)',
                fontSize: '0.84rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label
                htmlFor="login-email"
                style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}
              >
                {activeCfg.shortLabel} Email Address
              </label>
              <div className="portal-input-wrap">
                <Mail size={16} color="var(--text-muted)" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={DEMO_ACCOUNTS[selectedRole].email}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}
              >
                Password
              </label>
              <div className="portal-input-wrap">
                <Lock size={16} color="var(--text-muted)" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ color: 'var(--text-muted)', display: 'flex' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="gradient-border-btn"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem', marginTop: '4px' }}
            >
              <span>{isLoading ? 'Verifying Credentials...' : `Enter ${activeCfg.label}`}</span>
              <ArrowRight size={17} />
            </button>
          </form>

          {/* 1-Click Instant Demo Login */}
          <div style={{ marginTop: '14px' }}>
            <button
              type="button"
              onClick={() => handleQuickDemo(selectedRole)}
              className="glass-btn"
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '10px 14px',
                borderColor: `${activeCfg.accent}55`,
                color: activeCfg.accent,
                fontSize: '0.88rem'
              }}
            >
              <Sparkles size={15} />
              <span>Instant Demo Login ({DEMO_ACCOUNTS[selectedRole].name})</span>
            </button>
          </div>

          {/* Demo Credentials Reference Box */}
          <div className="portal-demo-box">
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Viva Demo Credentials</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Mock Local Auth</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>
              <div>Student: {DEMO_ACCOUNTS.student.email} / {DEMO_ACCOUNTS.student.password}</div>
              <div>Teacher: {DEMO_ACCOUNTS.teacher.email} / {DEMO_ACCOUNTS.teacher.password}</div>
              <div>Admin: {DEMO_ACCOUNTS.admin.email} / {DEMO_ACCOUNTS.admin.password}</div>
            </div>
          </div>

          {/* Independent Portal Links & Signup */}
          <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <div>
              New scholar?{' '}
              <Link to="/signup" style={{ color: 'var(--electric-violet)', fontWeight: 700 }}>
                Create Student Account
              </Link>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login/student" style={{ color: 'var(--cyan-accent)' }}>Student</Link>
              <Link to="/login/teacher" style={{ color: 'var(--emerald-accent)' }}>Teacher</Link>
              <Link to="/login/admin" style={{ color: 'var(--pink-accent)' }}>Admin</Link>
            </div>
          </div>
        </section>
      </main>

      {/* Subtle Footer */}
      <footer className="portal-footer-bar">
        <span>© {CURRENT_YEAR} LearnSphere EdTech LMS • Final-Year Capstone Project</span>
        <span>Frontend Demo Mode (LocalStorage Persistence • Not Production Auth)</span>
      </footer>
    </div>
  );
}
