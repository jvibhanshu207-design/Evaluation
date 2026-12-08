import React from 'react';
import { BarChart3, Download, TrendingUp, Award, DollarSign, Users } from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import StatCard from '../../components/common/StatCard';
import ProgressBar from '../../components/common/ProgressBar';
import { sound } from '../../utils/sound';
import '../PortalShared.css';

export default function AdminReportsPage() {
  const { courses } = useCourses();
  const { students, teachers, enrollments, quizSubmissions, attendance } = useLms();

  const totalRev = enrollments.reduce((sum, e) => sum + Number(e.amount || 49.99), 0);
  const avgQuiz =
    quizSubmissions.length > 0
      ? Math.round(quizSubmissions.reduce((s, q) => s + q.score, 0) / quizSubmissions.length)
      : 86;
  const attRate =
    attendance.length > 0
      ? Math.round((attendance.filter((a) => a.status === 'Present').length / attendance.length) * 100)
      : 92;

  const courseBreakdown = courses.map((c) => {
    const count = enrollments.filter((e) => e.courseId === c.id).length;
    const rev = enrollments
      .filter((e) => e.courseId === c.id)
      .reduce((sum, e) => sum + Number(e.amount || c.price || 49.99), 0);
    return { id: c.id, title: c.title, count, rev };
  });

  const maxRev = Math.max(...courseBreakdown.map((c) => c.rev), 100);

  const handleExportCsv = () => {
    sound.playSuccess();
    const header = 'Course ID,Course Title,Active Enrollments,Revenue USD\n';
    const rows = courseBreakdown
      .map((c) => `"${c.id}","${c.title.replace(/"/g, '""')}",${c.count},${c.rev.toFixed(2)}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'learnsphere-analytics-report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <BarChart3 size={18} color="var(--cyan-accent)" />
            <span>Executive Analytics & Exports</span>
          </div>
          <h1 className="page-title">
            Reports & <span className="gradient-text">Platform Analytics</span>
          </h1>
          <p className="page-subtitle">
            Analyze institutional revenue, course enrollment velocity, assessment accuracy, and export CSV summaries for academic audits.
          </p>
        </div>

        <button type="button" onClick={handleExportCsv} className="gradient-border-btn">
          <Download size={16} />
          <span>Export CSV Report</span>
        </button>
      </div>

      <div className="portal-stats-grid">
        <StatCard title="Total Revenue" value={`$${totalRev.toFixed(2)}`} subtext="Verified enrollment fees" icon={DollarSign} colorTheme="amber" />
        <StatCard title="Avg Quiz Accuracy" value={`${avgQuiz}%`} subtext={`${quizSubmissions.length} graded attempts`} icon={Award} colorTheme="cyan" />
        <StatCard title="Attendance Health" value={`${attRate}%`} subtext={`${attendance.length} sessions logged`} icon={TrendingUp} colorTheme="emerald" />
        <StatCard title="Faculty : Student" value={`1 : ${Math.max(1, Math.round(students.length / Math.max(1, teachers.length)))}`} subtext={`${teachers.length} teachers / ${students.length} students`} icon={Users} colorTheme="purple" />
      </div>

      <div className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Course Revenue & Enrollment Distribution</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {courseBreakdown.map((item) => {
            const pct = Math.round((item.rev / maxRev) * 100);
            return (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span style={{ fontWeight: 700 }}>{item.title}</span>
                  <span style={{ color: 'var(--cyan-accent)', fontWeight: 700 }}>
                    {item.count} enrollments • ${item.rev.toFixed(2)}
                  </span>
                </div>
                <ProgressBar progress={Math.max(pct, 8)} height={8} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
