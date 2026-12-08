import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function getHomeRouteForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'teacher') return '/teacher';
  return '/dashboard';
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const portalHome = getHomeRouteForRole(user.role);
    return (
      <div style={{ padding: '48px 20px', display: 'flex', justifyContent: 'center' }}>
        <div
          className="glass-panel animate-modal-pop"
          style={{
            maxWidth: '520px',
            width: '100%',
            padding: '36px',
            textAlign: 'center',
            borderColor: 'rgba(244, 63, 94, 0.4)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              margin: '0 auto 16px',
              borderRadius: '18px',
              background: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(244, 63, 94, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--rose-accent)'
            }}
          >
            <ShieldAlert size={32} />
          </div>

          <span className="pill-badge badge-danger" style={{ marginBottom: '12px' }}>
            403 • Role-Based Access Restricted
          </span>

          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '10px' }}>
            Portal Access Denied
          </h2>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6', marginBottom: '24px' }}>
            You are currently signed in as <strong>{user.name}</strong> ({user.role.toUpperCase()}). This section is restricted to{' '}
            <strong>{allowedRoles.map((r) => r.toUpperCase()).join(' / ')}</strong> accounts only.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate(portalHome)}
              className="gradient-border-btn"
            >
              <ArrowLeft size={16} />
              <span>Return to My {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="glass-btn"
            >
              <LogIn size={16} />
              <span>Switch Role</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
