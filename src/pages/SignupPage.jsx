import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { sound } from '../utils/sound';
import Logo from '../components/common/Logo';
import OrbitalSpaceBackground from '../components/common/OrbitalSpaceBackground';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateRegistrationFields(values) {
  const errors = {};
  const name = (values.name || '').trim();
  const email = (values.email || '').trim();
  const password = values.password || '';
  const confirmPassword = values.confirmPassword || '';

  if (name.length < 3) {
    errors.name = 'Full name must be at least 3 characters.';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid university or personal email address.';
  }
  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (!/[0-9]/.test(password) || !/[a-zA-Z]/.test(password)) {
    errors.password = 'Password must include both letters and numbers.';
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!values.acceptTerms) {
    errors.acceptTerms = 'Please accept the academic integrity & demo terms.';
  }
  return errors;
}

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState('1st Semester');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');

  const { signup, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const fieldErrors = useMemo(
    () =>
      validateRegistrationFields({
        name,
        email,
        password,
        confirmPassword,
        acceptTerms
      }),
    [name, email, password, confirmPassword, acceptTerms]
  );

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    if (score <= 1) return { label: 'Weak', color: 'var(--rose-accent)', pct: 25 };
    if (score <= 3) return { label: 'Moderate', color: '#FBBF24', pct: 62 };
    return { label: 'Strong', color: 'var(--emerald-accent)', pct: 100 };
  }, [password]);

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSignup = (e) => {
    e.preventDefault();
    setSubmitError('');
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true
    });

    if (Object.keys(fieldErrors).length > 0) {
      setSubmitError('Please fix the highlighted validation errors before continuing.');
      showToast({
        title: 'Validation Required',
        message: 'Check all highlighted registration fields.',
        type: 'error'
      });
      return;
    }

    sound.playClick();
    const res = signup({ name, email, password, branch, semester });
    if (!res.success) {
      setSubmitError(res.error);
      showToast({ title: 'Registration Error', message: res.error, type: 'error' });
      return;
    }
    sound.playSuccess();
    showToast({
      title: 'Welcome to LearnSphere!',
      message: `Student account created for ${name.trim()}.`,
      type: 'success'
    });
    navigate('/dashboard');
  };

  const handleDemoLogin = () => {
    sound.playClick();
    loginAsDemo();
    navigate('/dashboard');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <OrbitalSpaceBackground isPaused={false} />

      <div
        className="glass-panel animate-modal-pop"
        style={{
          width: '100%',
          maxWidth: '540px',
          padding: '36px 34px',
          backgroundColor: 'var(--bg-glass)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          position: 'relative',
          zIndex: 2
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <Logo size="lg" to="/" />
          </div>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.9rem', fontWeight: 800, marginBottom: '6px' }}>
            Student Registration
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Create your validated LearnSphere scholar account
          </p>
        </div>

        {submitError && (
          <div
            role="alert"
            style={{
              marginBottom: '14px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(244, 63, 94, 0.35)',
              color: 'var(--rose-accent)',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <AlertCircle size={16} />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSignup} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label htmlFor="reg-name" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '5px' }}>
              Full Name
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(0, 0, 0, 0.25)',
                border: `1px solid ${touched.name && fieldErrors.name ? 'var(--rose-accent)' : 'var(--card-border)'}`
              }}
            >
              <User size={16} color="var(--text-muted)" />
              <input
                id="reg-name"
                type="text"
                placeholder="e.g. Vibhanshu Jain"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => markTouched('name')}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '0.9rem', width: '100%' }}
              />
            </div>
            {touched.name && fieldErrors.name && (
              <span style={{ fontSize: '0.76rem', color: 'var(--rose-accent)', marginTop: '4px', display: 'block' }}>
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '5px' }}>
              University Email
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(0, 0, 0, 0.25)',
                border: `1px solid ${touched.email && fieldErrors.email ? 'var(--rose-accent)' : 'var(--card-border)'}`
              }}
            >
              <Mail size={16} color="var(--text-muted)" />
              <input
                id="reg-email"
                type="email"
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => markTouched('email')}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '0.9rem', width: '100%' }}
              />
            </div>
            {touched.email && fieldErrors.email && (
              <span style={{ fontSize: '0.76rem', color: 'var(--rose-accent)', marginTop: '4px', display: 'block' }}>
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label htmlFor="reg-branch" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '5px' }}>
                Academic Branch
              </label>
              <select
                id="reg-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-primary)',
                  fontSize: '0.86rem'
                }}
              >
                <option value="Computer Science & Engineering">Computer Science</option>
                <option value="Artificial Intelligence & ML">AI & Data Science</option>
                <option value="Information Technology">Information Tech</option>
                <option value="Electronics & Communication">Electronics</option>
              </select>
            </div>

            <div>
              <label htmlFor="reg-sem" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '5px' }}>
                Semester
              </label>
              <select
                id="reg-sem"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-primary)',
                  fontSize: '0.86rem'
                }}
              >
                <option value="1st Semester">1st Semester</option>
                <option value="2nd Semester">2nd Semester</option>
                <option value="3rd Semester">3rd Semester</option>
                <option value="4th Semester">4th Semester</option>
                <option value="5th Semester">5th Semester</option>
                <option value="6th Semester">6th Semester</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label htmlFor="reg-password" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '5px' }}>
                Password
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(0, 0, 0, 0.25)',
                  border: `1px solid ${touched.password && fieldErrors.password ? 'var(--rose-accent)' : 'var(--card-border)'}`
                }}
              >
                <Lock size={15} color="var(--text-muted)" />
                <input
                  id="reg-password"
                  type="password"
                  placeholder="Min 6 chars + number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => markTouched('password')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '0.88rem', width: '100%' }}
                />
              </div>
              {touched.password && fieldErrors.password && (
                <span style={{ fontSize: '0.74rem', color: 'var(--rose-accent)', marginTop: '4px', display: 'block' }}>
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '5px' }}>
                Confirm Password
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(0, 0, 0, 0.25)',
                  border: `1px solid ${touched.confirmPassword && fieldErrors.confirmPassword ? 'var(--rose-accent)' : 'var(--card-border)'}`
                }}
              >
                <ShieldCheck size={15} color="var(--text-muted)" />
                <input
                  id="reg-confirm"
                  type="password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => markTouched('confirmPassword')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '0.88rem', width: '100%' }}
                />
              </div>
              {touched.confirmPassword && fieldErrors.confirmPassword && (
                <span style={{ fontSize: '0.74rem', color: 'var(--rose-accent)', marginTop: '4px', display: 'block' }}>
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>
          </div>

          {password && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                <span>Password Strength</span>
                <span style={{ color: passwordStrength.color, fontWeight: 700 }}>{passwordStrength.label}</span>
              </div>
              <div style={{ height: '5px', borderRadius: '99px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${passwordStrength.pct}%`, background: passwordStrength.color, transition: 'width 0.3s ease' }} />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => {
                  setAcceptTerms(e.target.checked);
                  markTouched('acceptTerms');
                }}
                style={{ accentColor: 'var(--cyan-accent)' }}
              />
              <span>I agree to the LearnSphere Academic Honor Code & Demo Terms</span>
            </label>
            {touched.acceptTerms && fieldErrors.acceptTerms && (
              <span style={{ fontSize: '0.74rem', color: 'var(--rose-accent)', marginTop: '4px', display: 'block' }}>
                {fieldErrors.acceptTerms}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="gradient-border-btn"
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.96rem', marginTop: '4px' }}
          >
            <CheckCircle2 size={16} />
            <span>Complete Registration</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <div style={{ marginTop: '14px' }}>
          <button
            type="button"
            onClick={handleDemoLogin}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(34, 211, 238, 0.12)',
              border: '1px solid rgba(34, 211, 238, 0.35)',
              color: 'var(--cyan-accent)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer'
            }}
          >
            Try Demo Account (Vibhanshu Jain)
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--electric-violet)', fontWeight: 700 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
