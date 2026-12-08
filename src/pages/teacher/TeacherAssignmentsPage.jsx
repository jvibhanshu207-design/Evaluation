import React, { useState } from 'react';
import { FileCheck2, Plus, Award, CheckCircle2 } from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import Modal from '../../components/common/Modal';
import '../PortalShared.css';

export default function TeacherAssignmentsPage() {
  const { courses } = useCourses();
  const { assignments, createAssignment, gradeAssignment } = useLms();

  const [filterTab, setFilterTab] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [gradingItem, setGradingItem] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id || 'java-programming');
  const [dueDate, setDueDate] = useState('In 7 days');
  const [marks, setMarks] = useState('25');
  const [description, setDescription] = useState('');

  const [gradeValue, setGradeValue] = useState('');
  const [feedbackValue, setFeedbackValue] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    createAssignment({
      title: title.trim(),
      courseId,
      dueDate,
      marks: Number(marks) || 25,
      description: description.trim()
    });
    notify(`Assignment "${title.trim()}" published to students.`);
    setTitle('');
    setDescription('');
    setCreateOpen(false);
  };

  const openGradeModal = (asg) => {
    setGradingItem(asg);
    setGradeValue(asg.grade !== null && asg.grade !== undefined ? String(asg.grade) : String(Math.round(asg.marks * 0.9)));
    setFeedbackValue(asg.feedback || 'Great architecture and clean implementation.');
  };

  const handleGradeSubmit = (e) => {
    e.preventDefault();
    if (!gradingItem) return;
    const bounded = Math.min(gradingItem.marks, Math.max(0, Number(gradeValue) || 0));
    gradeAssignment(gradingItem.id, bounded, feedbackValue.trim());
    notify(`Graded "${gradingItem.title}" with ${bounded}/${gradingItem.marks}.`);
    setGradingItem(null);
  };

  const filtered = assignments.filter((a) => filterTab === 'All' || a.status === filterTab);

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <FileCheck2 size={18} color="var(--pink-accent)" />
            <span style={{ color: 'var(--pink-accent)' }}>Coursework & Evaluation</span>
          </div>
          <h1 className="page-title">
            Assignments & <span className="gradient-text">Submission Review</span>
          </h1>
          <p className="page-subtitle">
            Create new coursework assignments, inspect student submissions, and publish grades with personalized feedback.
          </p>
        </div>

        <button type="button" onClick={() => setCreateOpen(true)} className="gradient-border-btn">
          <Plus size={17} />
          <span>Create Assignment</span>
        </button>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['All', 'Submitted', 'Pending', 'Graded'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilterTab(tab)}
            className={filterTab === tab ? 'gradient-border-btn' : 'glass-btn'}
            style={{ padding: '8px 16px', fontSize: '0.84rem' }}
          >
            {tab} ({tab === 'All' ? assignments.length : assignments.filter((a) => a.status === tab).length})
          </button>
        ))}
      </div>

      <div className="portal-equal-grid">
        {filtered.map((asg) => (
          <div key={asg.id} className="glass-panel portal-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--cyan-accent)' }}>{asg.courseName}</span>
              <span
                className={`pill-badge ${
                  asg.status === 'Graded'
                    ? 'badge-positive'
                    : asg.status === 'Submitted'
                    ? 'badge-cyan'
                    : 'badge-warning'
                }`}
              >
                {asg.status}
              </span>
            </div>

            <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>{asg.title}</h3>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              {asg.description}
            </p>

            {asg.submissionText && (
              <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'rgba(0,0,0,0.22)', border: '1px solid var(--card-border)', fontSize: '0.78rem' }}>
                <strong style={{ color: 'var(--emerald-accent)' }}>Student Submission:</strong>
                <div style={{ color: 'var(--text-secondary)', marginTop: '4px', fontFamily: 'var(--font-mono)', wordBreak: 'break-word' }}>
                  {asg.submissionText.slice(0, 140)}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {asg.status === 'Graded' ? `Score: ${asg.grade}/${asg.marks}` : `Max: ${asg.marks} Marks`} • Due {asg.dueDate}
              </span>
              <button
                type="button"
                onClick={() => openGradeModal(asg)}
                className="gradient-border-btn"
                style={{ padding: '7px 14px', fontSize: '0.8rem' }}
              >
                <Award size={14} />
                <span>{asg.status === 'Graded' ? 'Update Grade' : 'Review & Grade'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Assignment Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} maxWidth="540px">
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>Create New Assignment</h2>
        <form onSubmit={handleCreate} className="portal-form-grid">
          <div className="portal-field full">
            <label>Assignment Title</label>
            <input className="portal-input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Implement Graph BFS/DFS Visualizer" />
          </div>
          <div className="portal-field full">
            <label>Target Course</label>
            <select className="portal-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label>Due Date Label</label>
            <input className="portal-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Total Marks</label>
            <input type="number" className="portal-input" value={marks} onChange={(e) => setMarks(e.target.value)} />
          </div>
          <div className="portal-field full">
            <label>Instructions / Brief</label>
            <textarea rows={3} className="portal-textarea" required value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={() => setCreateOpen(false)} className="glass-btn">Cancel</button>
            <button type="submit" className="gradient-border-btn">Publish Assignment</button>
          </div>
        </form>
      </Modal>

      {/* Grade Submission Modal */}
      <Modal isOpen={!!gradingItem} onClose={() => setGradingItem(null)} maxWidth="500px">
        {gradingItem && (
          <form onSubmit={handleGradeSubmit} className="portal-form-grid">
            <div className="portal-field full">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Grade Assignment</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{gradingItem.title}</p>
            </div>
            <div className="portal-field full">
              <label>Score (Out of {gradingItem.marks})</label>
              <input
                type="number"
                min="0"
                max={gradingItem.marks}
                required
                className="portal-input"
                value={gradeValue}
                onChange={(e) => setGradeValue(e.target.value)}
              />
            </div>
            <div className="portal-field full">
              <label>Instructor Feedback</label>
              <textarea
                rows={3}
                required
                className="portal-textarea"
                value={feedbackValue}
                onChange={(e) => setFeedbackValue(e.target.value)}
              />
            </div>
            <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setGradingItem(null)} className="glass-btn">Cancel</button>
              <button type="submit" className="gradient-border-btn">Save Grade</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
