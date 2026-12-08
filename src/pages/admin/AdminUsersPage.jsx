import React, { useState } from 'react';
import { Users, UserCheck, Plus, Edit2, Trash2, Eye, Search, CheckCircle2 } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import Modal from '../../components/common/Modal';
import '../PortalShared.css';

export default function AdminUsersPage({ roleFilter = 'student' }) {
  const { students, teachers, addUserRecord, updateUserRecord, deleteUserRecord } = useLms();
  const isTeacherView = roleFilter === 'teacher';
  const records = isTeacherView ? teachers : students;

  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [branchOrDept, setBranchOrDept] = useState('');
  const [semOrSpec, setSemOrSpec] = useState('');
  const [status, setStatus] = useState('Active');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const openAdd = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setBranchOrDept(isTeacherView ? 'Computer Science & Engineering' : 'Computer Science & Engineering');
    setSemOrSpec(isTeacherView ? 'Full-Stack & Cloud Systems' : '4th Semester');
    setStatus('Active');
    setFormOpen(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setBranchOrDept(isTeacherView ? u.department || u.branch || '' : u.branch || '');
    setSemOrSpec(isTeacherView ? u.specialization || '' : u.semester || '');
    setStatus(u.status || 'Active');
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const payload = isTeacherView
      ? {
          name: name.trim(),
          email: email.trim(),
          role: 'teacher',
          department: branchOrDept.trim(),
          specialization: semOrSpec.trim(),
          status
        }
      : {
          name: name.trim(),
          email: email.trim(),
          role: 'student',
          branch: branchOrDept.trim(),
          semester: semOrSpec.trim(),
          status
        };

    if (editingUser) {
      updateUserRecord(editingUser.id, payload);
      notify(`Updated ${isTeacherView ? 'teacher' : 'student'} "${name.trim()}".`);
    } else {
      addUserRecord(payload);
      notify(`Added new ${isTeacherView ? 'teacher' : 'student'} "${name.trim()}".`);
    }
    setFormOpen(false);
  };

  const filtered = records.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.studentId || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            {isTeacherView ? <UserCheck size={18} color="var(--emerald-accent)" /> : <Users size={18} color="var(--cyan-accent)" />}
            <span>Admin Directory Governance</span>
          </div>
          <h1 className="page-title">
            {isTeacherView ? 'Teacher' : 'Student'} <span className="gradient-text">Management</span>
          </h1>
          <p className="page-subtitle">
            {isTeacherView
              ? 'Add, edit, inspect, and manage faculty instructors across LearnSphere academic tracks.'
              : 'Add, edit, inspect, and manage enrolled students across all departments and semesters.'}
          </p>
        </div>

        <button type="button" onClick={openAdd} className="gradient-border-btn">
          <Plus size={17} />
          <span>Add {isTeacherView ? 'Teacher' : 'Student'}</span>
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
          <input
            type="text"
            placeholder={`Search ${isTeacherView ? 'teachers' : 'students'}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Total: <strong>{filtered.length}</strong> {isTeacherView ? 'teachers' : 'students'}
        </span>
      </div>

      <div className="glass-panel portal-card">
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Name & ID</th>
                <th>Email</th>
                <th>{isTeacherView ? 'Department' : 'Branch'}</th>
                <th>{isTeacherView ? 'Specialization' : 'Semester'}</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={u.avatar} alt={u.name} style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontWeight: 700 }}>{u.name}</div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{u.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td>{isTeacherView ? u.department || u.branch : u.branch}</td>
                  <td>{isTeacherView ? u.specialization : u.semester}</td>
                  <td>
                    <span className={`pill-badge ${u.status === 'Inactive' ? 'badge-warning' : 'badge-positive'}`}>
                      {u.status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" onClick={() => setViewingUser(u)} className="portal-icon-btn" title="View details">
                        <Eye size={14} />
                      </button>
                      <button type="button" onClick={() => openEdit(u)} className="portal-icon-btn" title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Remove ${u.name}?`)) {
                            deleteUserRecord(u.id);
                            notify(`Removed "${u.name}".`);
                          }
                        }}
                        className="portal-icon-btn danger"
                        title="Delete"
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

      {/* Add / Edit Modal */}
      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} maxWidth="520px">
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>
          {editingUser ? `Edit ${isTeacherView ? 'Teacher' : 'Student'}` : `Add New ${isTeacherView ? 'Teacher' : 'Student'}`}
        </h2>
        <form onSubmit={handleSave} className="portal-form-grid">
          <div className="portal-field full">
            <label>Full Name</label>
            <input className="portal-input" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="portal-field full">
            <label>Email Address</label>
            <input type="email" className="portal-input" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>{isTeacherView ? 'Department' : 'Academic Branch'}</label>
            <input className="portal-input" required value={branchOrDept} onChange={(e) => setBranchOrDept(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>{isTeacherView ? 'Specialization' : 'Semester'}</label>
            <input className="portal-input" required value={semOrSpec} onChange={(e) => setSemOrSpec(e.target.value)} />
          </div>
          <div className="portal-field full">
            <label>Account Status</label>
            <select className="portal-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={() => setFormOpen(false)} className="glass-btn">Cancel</button>
            <button type="submit" className="gradient-border-btn">{editingUser ? 'Save Changes' : 'Create Record'}</button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal isOpen={!!viewingUser} onClose={() => setViewingUser(null)} maxWidth="460px">
        {viewingUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <img src={viewingUser.avatar} alt={viewingUser.name} style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--cyan-accent)' }} />
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{viewingUser.name}</h3>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--cyan-accent)' }}>{viewingUser.studentId}</div>
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem' }}>
              <div><strong>Email:</strong> {viewingUser.email}</div>
              <div><strong>{isTeacherView ? 'Department' : 'Branch'}:</strong> {isTeacherView ? viewingUser.department : viewingUser.branch}</div>
              <div><strong>{isTeacherView ? 'Specialization' : 'Semester'}:</strong> {isTeacherView ? viewingUser.specialization : viewingUser.semester}</div>
              <div><strong>Status:</strong> {viewingUser.status || 'Active'}</div>
              <div><strong>Joined:</strong> {viewingUser.joinedAt || '2026-01-12'}</div>
              {viewingUser.bio && <div><strong>Bio:</strong> {viewingUser.bio}</div>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
