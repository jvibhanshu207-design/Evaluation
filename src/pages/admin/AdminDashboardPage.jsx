import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  DollarSign,
  ShieldCheck,
  QrCode,
  TrendingUp,
  Activity,
  UserCheck,
  BarChart3,
  Settings,
  Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import StatCard from '../../components/common/StatCard';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import '../PortalShared.css';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { courses } = useCourses();
  const { students, teachers, enrollments, attendance, qrCodes, activities } = useLms();

  const totalRevenue = enrollments.reduce((sum, e) => sum + Number(e.amount || 49.99), 0);
  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const attendancePct = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 95;

  const monthlyRevenue = [
    { label: 'May', val: 58 },
    { label: 'Jun', val: 66 },
    { label: 'Jul', val: 74 },
    { label: 'Aug', val: 85 },
    { label: 'Sep', val: 92 },
    { label: 'Oct', val: 100 }
  ];

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <ShieldCheck size={18} color="var(--pink-accent)" />
            <span style={{ color: 'var(--pink-accent)' }}>Executive Governance Console</span>
          </div>
          <h1 className="page-title">
            Admin Control Center • <span className="gradient-text">{user?.name || 'Dr. Sarah Vance'}</span>
          </h1>
          <p className="page-subtitle">
            Complete institutional oversight across students, faculty, courses, enrollments, QR attendance security, and revenue analytics.
          </p>
        </div>

        <div className="portal-action-row">
          <Link to="/admin/reports" className="glass-btn">
            <BarChart3 size={16} />
            <span>Reports & Analytics</span>
          </Link>
          <Link to="/admin/qr-codes" className="gradient-border-btn">
            <QrCode size={16} />
            <span>QR Management</span>
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="portal-stats-grid">
        <StatCard
          title="Total Students"
          value={<AnimatedCounter value={students.length} />}
          subtext="Active enrolled learners"
          icon={Users}
          colorTheme="cyan"
          badge="Verified Roster"
          badgeType="positive"
        />
        <StatCard
          title="Faculty Teachers"
          value={<AnimatedCounter value={teachers.length} />}
          subtext="Across CSE, AI & Web tracks"
          icon={UserCheck}
          colorTheme="emerald"
        />
        <StatCard
          title="Published Courses"
          value={<AnimatedCounter value={courses.length} />}
          subtext={`${enrollments.length} active enrollments`}
          icon={BookOpen}
          colorTheme="purple"
        />
        <StatCard
          title="Platform Revenue"
          value={<AnimatedCounter value={totalRevenue} prefix="$" decimals={2} />}
          subtext="Course enrollment ledger"
          icon={DollarSign}
          colorTheme="amber"
          badge="+18.4% MoM"
          badgeType="positive"
        />
        <StatCard
          title="Attendance Health"
          value={`${attendancePct}%`}
          subtext={`${qrCodes.length} managed QR codes`}
          isCircular={true}
          circularProgress={attendancePct}
          colorTheme="pink"
        />
      </div>

      {/* Revenue Chart + Recent Activities */}
      <div className="portal-two-col">
        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="var(--cyan-accent)" />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Platform Growth & Enrollment Index</h2>
            </div>
            <span className="pill-badge badge-positive">Autumn 2026</span>
          </div>

          <div className="portal-chart-bars">
            {monthlyRevenue.map((m) => (
              <div key={m.label} className="portal-bar-col">
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--electric-violet)' }}>
                  {m.val}%
                </span>
                <div className="portal-bar-track">
                  <div className="portal-bar-fill" style={{ height: `${m.val}%` }} />
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="var(--emerald-accent)" />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Live Audit Stream</h2>
            </div>
            <Link to="/admin/attendance" style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', fontWeight: 600 }}>
              Attendance →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} style={{ padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{act.action}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {act.actor} ({act.role}) • {act.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Admin Modules */}
      <div className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Administrative Modules</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
          <Link to="/admin/students" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Users size={20} color="var(--cyan-accent)" />
            <strong>Student Management</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Add, edit, view & remove</span>
          </Link>
          <Link to="/admin/teachers" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <UserCheck size={20} color="var(--emerald-accent)" />
            <strong>Teacher Management</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Faculty accounts & tracks</span>
          </Link>
          <Link to="/admin/enrollments" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <BookOpen size={20} color="var(--electric-violet)" />
            <strong>Enrollments</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Assign courses & billing</span>
          </Link>
          <Link to="/admin/announcements" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Bell size={20} color="var(--pink-accent)" />
            <strong>Announcements</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Broadcast system notices</span>
          </Link>
          <Link to="/admin/settings" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Settings size={20} color="#FBBF24" />
            <strong>Platform Settings</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Governance & QR rules</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
