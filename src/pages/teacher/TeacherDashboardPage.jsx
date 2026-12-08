import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  FileCheck2,
  QrCode,
  TrendingUp,
  HelpCircle,
  PlusCircle,
  Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import StatCard from '../../components/common/StatCard';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import '../PortalShared.css';

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const { courses } = useCourses();
  const { students, enrollments, assignments, quizzes, attendance, qrCodes, activities } = useLms();

  const submittedToGrade = assignments.filter((a) => a.status === 'Submitted');
  const activeQrCount = qrCodes.filter(
    (q) => q.isActive && (!q.expiresAt || Date.now() < new Date(q.expiresAt).getTime())
  ).length;
  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const avgAttendance = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 92;

  const weeklyEngagement = [
    { day: 'Mon', val: 68 },
    { day: 'Tue', val: 82 },
    { day: 'Wed', val: 75 },
    { day: 'Thu', val: 94 },
    { day: 'Fri', val: 88 },
    { day: 'Sat', val: 62 },
    { day: 'Sun', val: 71 }
  ];

  return (
    <div className="portal-page">
      {/* Banner */}
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <BookOpen size={18} color="var(--emerald-accent)" />
            <span style={{ color: 'var(--emerald-accent)' }}>Teacher Workspace & Instruction Hub</span>
          </div>
          <h1 className="page-title">
            Welcome, <span className="gradient-text">{user?.name || 'Dr. Arvind Sharma'}</span>
          </h1>
          <p className="page-subtitle">
            {user?.department || 'Computer Science & Engineering'} • Manage courses, video lessons, assignments, quizzes, and live QR attendance sessions.
          </p>
        </div>

        <div className="portal-action-row">
          <Link to="/teacher/courses" className="glass-btn">
            <PlusCircle size={16} />
            <span>Manage Courses</span>
          </Link>
          <Link to="/teacher/attendance" className="gradient-border-btn">
            <QrCode size={16} />
            <span>Generate Attendance QR</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="portal-stats-grid">
        <StatCard
          title="Courses Managed"
          value={<AnimatedCounter value={courses.length} />}
          subtext="Published with video lessons"
          icon={BookOpen}
          colorTheme="emerald"
          badge="Active Curriculum"
          badgeType="positive"
        />
        <StatCard
          title="Enrolled Scholars"
          value={<AnimatedCounter value={enrollments.length || students.length} />}
          subtext={`${students.length} active students`}
          icon={Users}
          colorTheme="cyan"
        />
        <StatCard
          title="Submissions to Grade"
          value={<AnimatedCounter value={submittedToGrade.length} />}
          subtext={`${assignments.length} total assignments`}
          icon={FileCheck2}
          colorTheme="amber"
          badge={submittedToGrade.length > 0 ? 'Needs Review' : 'All Graded'}
          badgeType={submittedToGrade.length > 0 ? 'warning' : 'positive'}
        />
        <StatCard
          title="Class Attendance"
          value={`${avgAttendance}%`}
          subtext={`${activeQrCount} active QR sessions`}
          isCircular={true}
          circularProgress={avgAttendance}
          colorTheme="purple"
        />
      </div>

      {/* Chart + Submissions to Review */}
      <div className="portal-two-col">
        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="var(--emerald-accent)" />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Weekly Student Engagement</h2>
            </div>
            <span className="pill-badge badge-positive">+14% vs last week</span>
          </div>

          <div className="portal-chart-bars">
            {weeklyEngagement.map((item) => (
              <div key={item.day} className="portal-bar-col">
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cyan-accent)' }}>
                  {item.val}%
                </span>
                <div className="portal-bar-track">
                  <div className="portal-bar-fill" style={{ height: `${item.val}%` }} />
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileCheck2 size={18} color="#FBBF24" />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Review Queue</h2>
            </div>
            <Link to="/teacher/assignments" style={{ fontSize: '0.82rem', color: 'var(--cyan-accent)', fontWeight: 600 }}>
              Open Grading →
            </Link>
          </div>

          {submittedToGrade.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              All student submissions have been graded! You can create new assignments anytime.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {submittedToGrade.slice(0, 4).map((asg) => (
                <div
                  key={asg.id}
                  style={{
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{asg.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {asg.courseName} • {asg.marks} Marks
                    </div>
                  </div>
                  <Link to="/teacher/assignments" className="glass-btn" style={{ padding: '6px 12px', fontSize: '0.76rem' }}>
                    Grade
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions & Activity */}
      <div className="portal-two-col">
        <div className="glass-panel portal-card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Instructor Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <Link to="/teacher/courses" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <BookOpen size={20} color="var(--emerald-accent)" />
              <strong style={{ fontSize: '0.92rem' }}>Courses & Materials</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Add lessons & study notes</span>
            </Link>
            <Link to="/teacher/quizzes" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <HelpCircle size={20} color="var(--cyan-accent)" />
              <strong style={{ fontSize: '0.92rem' }}>Quizzes ({quizzes.length})</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Create & evaluate scores</span>
            </Link>
            <Link to="/teacher/students" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Users size={20} color="var(--electric-violet)" />
              <strong style={{ fontSize: '0.92rem' }}>Student Roster</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Track & evaluate scholars</span>
            </Link>
            <Link to="/teacher/attendance" className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <QrCode size={20} color="#FBBF24" />
              <strong style={{ fontSize: '0.92rem' }}>Attendance QR</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Live check-in sessions</span>
            </Link>
          </div>
        </div>

        <div className="glass-panel portal-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} color="var(--cyan-accent)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Recent Activity</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} style={{ padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{act.action}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {act.actor} • {act.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
