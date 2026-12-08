import React, { useState } from 'react';
import { BookOpen, Plus, Edit2, Trash2, QrCode, Search, CheckCircle2 } from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import Modal from '../../components/common/Modal';
import QRCodeDisplay from '../../components/qr/QRCodeDisplay';
import '../PortalShared.css';

export default function AdminCoursesPage() {
  const { courses, createCourse, updateCourse, deleteCourse } = useCourses();
  const { createQRCode } = useLms();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [qrPreviewCourse, setQrPreviewCourse] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState('Intermediate');
  const [duration, setDuration] = useState('12 hours');
  const [price, setPrice] = useState('49.99');
  const [status, setStatus] = useState('Published');
  const [description, setDescription] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setCategory('Programming');
    setLevel('Intermediate');
    setDuration('12 hours');
    setPrice('49.99');
    setStatus('Published');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setTitle(c.title);
    setCategory(c.category || 'Programming');
    setLevel(c.level || 'Intermediate');
    setDuration(c.duration || '12 hours');
    setPrice(String(c.price ?? 49.99));
    setStatus(c.status || 'Published');
    setDescription(c.description || '');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      updateCourse(editing.id, {
        title: title.trim(),
        category,
        level,
        duration,
        price: Number(price) || 49.99,
        status,
        description: description.trim()
      });
      notify(`Updated course "${title.trim()}".`);
    } else {
      createCourse({
        title: title.trim(),
        category,
        level,
        duration,
        price: Number(price) || 49.99,
        status,
        description: description.trim()
      });
      notify(`Published new course "${title.trim()}".`);
    }
    setModalOpen(false);
  };

  const handleGenerateCourseQr = (course) => {
    const qr = createQRCode({
      type: 'course',
      courseId: course.id,
      title: `${course.title} — Course Info QR`,
      createdBy: 'Admin Governance'
    });
    setQrPreviewCourse({ course, qr });
  };

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <BookOpen size={18} color="var(--electric-violet)" />
            <span>Curriculum Catalog Governance</span>
          </div>
          <h1 className="page-title">
            Course <span className="gradient-text">Management</span>
          </h1>
          <p className="page-subtitle">
            Oversee all LearnSphere courses, pricing, publication status, and generate shareable Course Info QR codes.
          </p>
        </div>

        <button type="button" onClick={openAdd} className="gradient-border-btn">
          <Plus size={17} />
          <span>Add Course</span>
        </button>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="portal-toolbar">
        <div className="portal-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input type="text" placeholder="Search catalog..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          {filtered.length} Total Courses
        </span>
      </div>

      <div className="glass-panel portal-card">
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Course Title</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700 }}>{c.title}</td>
                  <td><span className="pill-badge badge-purple">{c.category}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{c.instructor?.name || c.instructor}</td>
                  <td style={{ fontWeight: 700, color: 'var(--cyan-accent)' }}>${Number(c.price || 0).toFixed(2)}</td>
                  <td>
                    <span className={`pill-badge ${c.status === 'Draft' ? 'badge-warning' : 'badge-positive'}`}>
                      {c.status || 'Published'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" onClick={() => handleGenerateCourseQr(c)} className="portal-icon-btn" title="Generate Course QR">
                        <QrCode size={14} />
                      </button>
                      <button type="button" onClick={() => openEdit(c)} className="portal-icon-btn" title="Edit course">
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete "${c.title}"?`)) {
                            deleteCourse(c.id);
                            notify(`Deleted "${c.title}".`);
                          }
                        }}
                        className="portal-icon-btn danger"
                        title="Delete course"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} maxWidth="540px">
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>
          {editing ? 'Edit Course' : 'Add Platform Course'}
        </h2>
        <form onSubmit={handleSave} className="portal-form-grid">
          <div className="portal-field full">
            <label>Course Title</label>
            <input className="portal-input" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Category</label>
            <input className="portal-input" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Status</label>
            <select className="portal-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <div className="portal-field">
            <label>Duration</label>
            <input className="portal-input" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Price ($)</label>
            <input type="number" step="0.01" className="portal-input" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div className="portal-field full">
            <label>Description</label>
            <textarea rows={3} className="portal-textarea" required value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={() => setModalOpen(false)} className="glass-btn">Cancel</button>
            <button type="submit" className="gradient-border-btn">{editing ? 'Save Changes' : 'Create Course'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!qrPreviewCourse} onClose={() => setQrPreviewCourse(null)} maxWidth="420px">
        {qrPreviewCourse && (
          <QRCodeDisplay
            value={`LEARNSPHERE|CRS|${qrPreviewCourse.qr.code}|${qrPreviewCourse.course.id}`}
            codeLabel={qrPreviewCourse.qr.code}
            title={qrPreviewCourse.course.title}
            subtitle={`Instructor: ${qrPreviewCourse.course.instructor?.name || qrPreviewCourse.course.instructor}`}
            downloadFilename={`${qrPreviewCourse.qr.code}.png`}
          />
        )}
      </Modal>
    </div>
  );
}
