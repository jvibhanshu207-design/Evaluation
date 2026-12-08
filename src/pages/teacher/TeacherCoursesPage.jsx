import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Video,
  FileText,
  Upload,
  CheckCircle2,
  Search
} from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import '../PortalShared.css';

export default function TeacherCoursesPage() {
  const { user } = useAuth();
  const {
    courses,
    createCourse,
    updateCourse,
    deleteCourse,
    addLessonToCourse,
    addMaterialToCourse,
    deleteMaterialFromCourse
  } = useCourses();

  const [searchQuery, setSearchQuery] = useState('');
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [lessonModalCourse, setLessonModalCourse] = useState(null);
  const [materialModalCourse, setMaterialModalCourse] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Course Form State
  const [cTitle, setCTitle] = useState('');
  const [cCategory, setCCategory] = useState('Programming');
  const [cLevel, setCLevel] = useState('Intermediate');
  const [cDuration, setCDuration] = useState('10 hours');
  const [cPrice, setCPrice] = useState('49.99');
  const [cDesc, setCDesc] = useState('');

  // Lesson Form State
  const [lTitle, setLTitle] = useState('');
  const [lVideoId, setLVideoId] = useState('BGTx91t8q50');
  const [lDuration, setLDuration] = useState('18:30');
  const [lDesc, setLDesc] = useState('');

  // Material Form State
  const [mTitle, setMTitle] = useState('');
  const [mType, setMType] = useState('PDF / Lecture Slides');
  const [mSize, setMSize] = useState('1.5 MB');
  const [mSummary, setMSummary] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const openCreateModal = () => {
    setEditingCourse(null);
    setCTitle('');
    setCCategory('Programming');
    setCLevel('Intermediate');
    setCDuration('10 hours');
    setCPrice('49.99');
    setCDesc('');
    setCourseModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setCTitle(course.title);
    setCCategory(course.category || 'Programming');
    setCLevel(course.level || 'Intermediate');
    setCDuration(course.duration || '10 hours');
    setCPrice(String(course.price ?? 49.99));
    setCDesc(course.description || '');
    setCourseModalOpen(true);
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    if (!cTitle.trim()) return;

    if (editingCourse) {
      updateCourse(editingCourse.id, {
        title: cTitle.trim(),
        category: cCategory,
        level: cLevel,
        duration: cDuration,
        price: Number(cPrice) || 49.99,
        description: cDesc.trim()
      });
      notify(`Updated "${cTitle.trim()}" successfully.`);
    } else {
      createCourse({
        title: cTitle.trim(),
        category: cCategory,
        level: cLevel,
        duration: cDuration,
        price: Number(cPrice) || 49.99,
        description: cDesc.trim(),
        instructor: {
          name: user?.name || 'Dr. Arvind Sharma',
          role: user?.roleTitle || 'Lead Instructor',
          avatar: user?.avatar,
          rating: 4.9,
          students: 120,
          bio: user?.bio || 'LearnSphere Faculty'
        }
      });
      notify(`Created new course "${cTitle.trim()}".`);
    }
    setCourseModalOpen(false);
  };

  const handleAddLesson = (e) => {
    e.preventDefault();
    if (!lessonModalCourse || !lTitle.trim()) return;
    addLessonToCourse(lessonModalCourse.id, {
      title: lTitle.trim(),
      videoId: lVideoId.trim() || 'BGTx91t8q50',
      duration: lDuration.trim() || '15:00',
      description: lDesc.trim() || 'Video lecture session.'
    });
    notify(`Added video lesson "${lTitle.trim()}" to ${lessonModalCourse.title}.`);
    setLTitle('');
    setLDesc('');
    setLessonModalCourse(null);
  };

  const handleAddMaterial = (e) => {
    e.preventDefault();
    if (!materialModalCourse || !mTitle.trim()) return;
    addMaterialToCourse(materialModalCourse.id, {
      title: mTitle.trim(),
      type: mType,
      size: mSize,
      summary: mSummary.trim()
    });
    notify(`Uploaded study material "${mTitle.trim()}".`);
    setMTitle('');
    setMSummary('');
  };

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <BookOpen size={18} color="var(--emerald-accent)" />
            <span style={{ color: 'var(--emerald-accent)' }}>Curriculum & Content Studio</span>
          </div>
          <h1 className="page-title">
            Manage Courses, <span className="gradient-text">Videos & Materials</span>
          </h1>
          <p className="page-subtitle">
            Create and edit courses, append YouTube video lessons to modules, and upload downloadable study materials for your students.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="gradient-border-btn">
          <Plus size={17} />
          <span>Create New Course</span>
        </button>
      </div>

      {toastMsg && (
        <div
          className="glass-panel"
          style={{
            padding: '12px 18px',
            borderColor: 'var(--emerald-accent)',
            color: 'var(--emerald-accent)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.88rem',
            fontWeight: 600
          }}
        >
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="portal-toolbar">
        <div className="portal-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses by title or category..."
          />
        </div>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Showing {filteredCourses.length} courses
        </span>
      </div>

      <div className="portal-equal-grid">
        {filteredCourses.map((course) => {
          const totalLessons = (course.modules || []).reduce(
            (sum, m) => sum + (m.lessons?.length || 0),
            0
          );
          const materialsCount = (course.materials || []).length;

          return (
            <div key={course.id} className="glass-panel glass-panel-hover portal-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span className="pill-badge badge-purple">{course.category}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => openEditModal(course)}
                    className="portal-icon-btn"
                    title="Edit course"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete "${course.title}"?`)) {
                        deleteCourse(course.id);
                        notify(`Deleted "${course.title}".`);
                      }
                    }}
                    className="portal-icon-btn danger"
                    title="Delete course"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{course.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: '1.5' }}>
                  {course.description?.slice(0, 120)}{course.description?.length > 120 ? '...' : ''}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '14px', fontSize: '0.78rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                <span>{totalLessons} Video Lessons</span>
                <span>•</span>
                <span>{materialsCount} Study Files</span>
                <span>•</span>
                <span>{course.duration}</span>
              </div>

              <div className="portal-action-row" style={{ marginTop: 'auto' }}>
                <button
                  type="button"
                  onClick={() => setLessonModalCourse(course)}
                  className="glass-btn"
                  style={{ flex: 1, justifyContent: 'center', padding: '8px 12px', fontSize: '0.8rem' }}
                >
                  <Video size={14} color="var(--cyan-accent)" />
                  <span>Add Video Lesson</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMaterialModalCourse(course)}
                  className="glass-btn"
                  style={{ flex: 1, justifyContent: 'center', padding: '8px 12px', fontSize: '0.8rem' }}
                >
                  <Upload size={14} color="var(--emerald-accent)" />
                  <span>Study Materials</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Course Modal */}
      <Modal isOpen={courseModalOpen} onClose={() => setCourseModalOpen(false)} maxWidth="580px">
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '16px' }}>
          {editingCourse ? 'Edit Course' : 'Create New Course'}
        </h2>
        <form onSubmit={handleSaveCourse} className="portal-form-grid">
          <div className="portal-field full">
            <label>Course Title</label>
            <input
              className="portal-input"
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="e.g., Cloud Native Architecture with Kubernetes"
            />
          </div>
          <div className="portal-field">
            <label>Category</label>
            <select className="portal-select" value={cCategory} onChange={(e) => setCCategory(e.target.value)}>
              <option value="Programming">Programming</option>
              <option value="Web Development">Web Development</option>
              <option value="Data Science">Data Science</option>
              <option value="Database">Database</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
            </select>
          </div>
          <div className="portal-field">
            <label>Level</label>
            <select className="portal-select" value={cLevel} onChange={(e) => setCLevel(e.target.value)}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Beginner to Advanced">Beginner to Advanced</option>
            </select>
          </div>
          <div className="portal-field">
            <label>Duration</label>
            <input className="portal-input" value={cDuration} onChange={(e) => setCDuration(e.target.value)} />
          </div>
          <div className="portal-field">
            <label>Price ($)</label>
            <input type="number" step="0.01" className="portal-input" value={cPrice} onChange={(e) => setCPrice(e.target.value)} />
          </div>
          <div className="portal-field full">
            <label>Course Description</label>
            <textarea
              rows={3}
              className="portal-textarea"
              required
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="Describe key learning outcomes..."
            />
          </div>
          <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <button type="button" onClick={() => setCourseModalOpen(false)} className="glass-btn">
              Cancel
            </button>
            <button type="submit" className="gradient-border-btn">
              <span>{editingCourse ? 'Save Changes' : 'Publish Course'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Video Lesson Modal */}
      <Modal isOpen={!!lessonModalCourse} onClose={() => setLessonModalCourse(null)} maxWidth="520px">
        {lessonModalCourse && (
          <>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>Add Video Lesson</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Course: <strong>{lessonModalCourse.title}</strong>
            </p>
            <form onSubmit={handleAddLesson} className="portal-form-grid">
              <div className="portal-field full">
                <label>Lesson Title</label>
                <input
                  className="portal-input"
                  required
                  value={lTitle}
                  onChange={(e) => setLTitle(e.target.value)}
                  placeholder="e.g., 11. Microservices & Event-Driven Patterns"
                />
              </div>
              <div className="portal-field">
                <label>YouTube Video ID</label>
                <input
                  className="portal-input"
                  required
                  value={lVideoId}
                  onChange={(e) => setLVideoId(e.target.value)}
                  placeholder="e.g., BGTx91t8q50"
                />
              </div>
              <div className="portal-field">
                <label>Duration</label>
                <input className="portal-input" value={lDuration} onChange={(e) => setLDuration(e.target.value)} />
              </div>
              <div className="portal-field full">
                <label>Lesson Summary</label>
                <textarea rows={3} className="portal-textarea" value={lDesc} onChange={(e) => setLDesc(e.target.value)} />
              </div>
              <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setLessonModalCourse(null)} className="glass-btn">Cancel</button>
                <button type="submit" className="gradient-border-btn">Add Lesson</button>
              </div>
            </form>
          </>
        )}
      </Modal>

      {/* Study Materials Modal */}
      <Modal isOpen={!!materialModalCourse} onClose={() => setMaterialModalCourse(null)} maxWidth="580px">
        {materialModalCourse && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Manage Study Materials</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {materialModalCourse.title}
              </p>
            </div>

            <form onSubmit={handleAddMaterial} className="portal-form-grid">
              <div className="portal-field full">
                <label>Material Title</label>
                <input
                  className="portal-input"
                  required
                  value={mTitle}
                  onChange={(e) => setMTitle(e.target.value)}
                  placeholder="e.g., Module 4 Lab Worksheet & Solutions"
                />
              </div>
              <div className="portal-field">
                <label>Format / Type</label>
                <select className="portal-select" value={mType} onChange={(e) => setMType(e.target.value)}>
                  <option value="PDF / Lecture Slides">PDF / Lecture Slides</option>
                  <option value="Cheat Sheet">Cheat Sheet</option>
                  <option value="Lab Manual">Lab Manual</option>
                  <option value="Source Code Pack">Source Code Pack</option>
                </select>
              </div>
              <div className="portal-field">
                <label>File Size</label>
                <input className="portal-input" value={mSize} onChange={(e) => setMSize(e.target.value)} />
              </div>
              <div className="portal-field full">
                <label>Notes / Summary</label>
                <input className="portal-input" value={mSummary} onChange={(e) => setMSummary(e.target.value)} placeholder="Brief overview of contents..." />
              </div>
              <div className="portal-field full">
                <button type="submit" className="gradient-border-btn" style={{ justifyContent: 'center' }}>
                  <Upload size={15} />
                  <span>Upload Material</span>
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {(courses.find((c) => c.id === materialModalCourse.id)?.materials || []).map((mat) => (
                <div
                  key={mat.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <FileText size={16} color="var(--cyan-accent)" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{mat.title}</div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{mat.type} • {mat.size}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMaterialFromCourse(materialModalCourse.id, mat.id)}
                    className="portal-icon-btn danger"
                    title="Delete material"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
