import React, { useState } from 'react';
import { Bell, Send, Trash2, CheckCircle2, Calendar, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { useNotifications } from '../../context/NotificationContext';
import '../PortalShared.css';

export default function PortalAnnouncementsPage() {
  const { user } = useAuth();
  const { announcements, publishAnnouncement, deleteAnnouncement } = useLms();
  const { addNotification } = useNotifications();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Academic');
  const [priority, setPriority] = useState('High');
  const [audience, setAudience] = useState('All Users');
  const [content, setContent] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const handlePublish = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    publishAnnouncement({
      title: title.trim(),
      category,
      priority,
      audience,
      content: content.trim(),
      author: user?.name || 'LearnSphere Administration'
    });

    addNotification({
      title: title.trim(),
      message: content.trim().slice(0, 90),
      type: 'announcement',
      link: '/announcements'
    });

    setToastMsg(`Announcement "${title.trim()}" broadcast to ${audience}!`);
    setTimeout(() => setToastMsg(''), 3000);
    setTitle('');
    setContent('');
  };

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <Bell size={18} color="var(--pink-accent)" />
            <span style={{ color: 'var(--pink-accent)' }}>Broadcast & Notification Center</span>
          </div>
          <h1 className="page-title">
            Announcements & <span className="gradient-text">Notifications</span>
          </h1>
          <p className="page-subtitle">
            Publish official notices, exam schedules, or course updates directly to student and faculty notification feeds.
          </p>
        </div>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <form onSubmit={handlePublish} className="glass-panel portal-card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Publish New Announcement</h2>
        <div className="portal-form-grid">
          <div className="portal-field full">
            <label>Announcement Title</label>
            <input className="portal-input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Final Project Viva Evaluation Schedule" />
          </div>
          <div className="portal-field">
            <label>Category</label>
            <select className="portal-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Academic">Academic</option>
              <option value="Examination">Examination</option>
              <option value="Workshop">Workshop</option>
              <option value="Platform">Platform</option>
            </select>
          </div>
          <div className="portal-field">
            <label>Priority</label>
            <select className="portal-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <div className="portal-field full">
            <label>Target Audience</label>
            <select className="portal-select" value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="All Users">All Users</option>
              <option value="Students Only">Students Only</option>
              <option value="Teachers Only">Teachers Only</option>
            </select>
          </div>
          <div className="portal-field full">
            <label>Message Content</label>
            <textarea rows={3} className="portal-textarea" required value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="gradient-border-btn" style={{ width: 'fit-content' }}>
          <Send size={15} />
          <span>Broadcast Announcement</span>
        </button>
      </form>

      <div className="portal-equal-grid">
        {announcements.map((ann) => (
          <div key={ann.id} className="glass-panel portal-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={`pill-badge ${ann.priority === 'Urgent' ? 'badge-danger' : ann.priority === 'High' ? 'badge-warning' : 'badge-cyan'}`}>
                {ann.priority} • {ann.category}
              </span>
              <button
                type="button"
                onClick={() => deleteAnnouncement(ann.id)}
                className="portal-icon-btn danger"
                title="Delete announcement"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>{ann.title}</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: '1.55' }}>
              {ann.content}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><User size={12} /> {ann.author}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} /> {ann.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
