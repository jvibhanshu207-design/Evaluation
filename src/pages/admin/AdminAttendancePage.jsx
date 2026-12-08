import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, XCircle, Search } from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import StatCard from '../../components/common/StatCard';
import '../PortalShared.css';

export default function AdminAttendancePage() {
  const { courses } = useCourses();
  const { attendance } = useLms();

  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const lateCount = attendance.filter((a) => a.status === 'Late').length;
  const absentCount = attendance.filter((a) => a.status === 'Absent').length;
  const rate = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 100;

  const filtered = attendance.filter((rec) => {
    const matchesCourse = courseFilter === 'All' || rec.courseId === courseFilter;
    const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
    const matchesSearch =
      rec.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.sessionTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rec.qrCode || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCourse && matchesStatus && matchesSearch;
  });

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <CalendarCheck size={18} color="var(--emerald-accent)" />
            <span>Institutional Attendance Monitoring</span>
          </div>
          <h1 className="page-title">
            Platform Attendance <span className="gradient-text">Monitor</span>
          </h1>
          <p className="page-subtitle">
            Real-time audit of QR check-ins and manual faculty attendance logs across all courses and cohorts.
          </p>
        </div>
      </div>

      <div className="portal-stats-grid">
        <StatCard title="Global Presence Rate" value={`${rate}%`} subtext={`${attendance.length} logged records`} isCircular={true} circularProgress={rate} colorTheme="emerald" />
        <StatCard title="Present Check-Ins" value={presentCount} subtext="Verified attendance" icon={CheckCircle2} colorTheme="cyan" />
        <StatCard title="Late Arrivals" value={lateCount} subtext="Flagged tardiness" icon={Clock} colorTheme="amber" />
        <StatCard title="Absences" value={absentCount} subtext="Requires follow-up" icon={XCircle} colorTheme="pink" />
      </div>

      <div className="portal-toolbar">
        <div className="portal-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search student, session, or QR code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <select className="portal-select" style={{ width: 'auto' }} value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
            <option value="All">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <select className="portal-select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
          </select>
        </div>
      </div>

      <div className="glass-panel portal-card">
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Session</th>
                <th>Date & Time</th>
                <th>Method / QR</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rec) => (
                <tr key={rec.id}>
                  <td style={{ fontWeight: 700 }}>{rec.studentName}</td>
                  <td>{rec.courseTitle}</td>
                  <td>{rec.sessionTitle}</td>
                  <td>{rec.date} • {rec.timestamp}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--cyan-accent)' }}>
                    {rec.method} ({rec.qrCode})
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
