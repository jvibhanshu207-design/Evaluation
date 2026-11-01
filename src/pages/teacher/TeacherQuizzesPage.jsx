import React, { useState } from 'react';
import { HelpCircle, Plus, CheckCircle2, Trophy, Trash2 } from 'lucide-react';
import { useCourses } from '../../context/CourseContext';
import { useLms } from '../../context/LmsContext';
import Modal from '../../components/common/Modal';
import '../PortalShared.css';

export default function TeacherQuizzesPage() {
  const { courses } = useCourses();
  const { quizzes, quizSubmissions, createQuiz } = useLms();

  const [createOpen, setCreateOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id || 'java-programming');
  const [durationMinutes, setDurationMinutes] = useState('10');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questions, setQuestions] = useState([
    {
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    }
  ]);              

  const addQuestionDraft = () => {
    setQuestions((prev) => [
      ...prev,
      { question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' }
    ]);
  };

  const updateQuestionField = (idx, field, val) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, [field]: val } : q))
    );
  };

  const updateOption = (qIdx, optIdx, val) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((o, j) => (j === optIdx ? val : o)) }
          : q
      )
    );
  };

  const handlePublishQuiz = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const validQuestions = questions
      .filter((q) => q.question.trim() && q.options.every((o) => o.trim()))
      .map((q, idx) => ({
        id: `tq-${Date.now()}-${idx}`,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        correctAnswer: Number(q.correctAnswer),
        explanation: q.explanation.trim() || 'Reviewed by instructor.'
      }));

    if (validQuestions.length === 0) return;

    createQuiz({
      title: title.trim(),
      courseId,
      durationMinutes: Number(durationMinutes) || 10,
      difficulty,
      questions: validQuestions
    });

    setToastMsg(`Published quiz "${title.trim()}" with ${validQuestions.length} question(s).`);
    setTimeout(() => setToastMsg(''), 3000);
    setTitle('');
    setQuestions([{ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' }]);
    setCreateOpen(false);
  };

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <HelpCircle size={18} color="var(--cyan-accent)" />
            <span>Quiz Authoring & Student Performance</span>
          </div>
          <h1 className="page-title">
            Quizzes & <span className="gradient-text">Performance Evaluation</span>
          </h1>
          <p className="page-subtitle">
            Build interactive multi-choice assessments for students and monitor real-time quiz scores across your cohorts.
          </p>
        </div>

        <button type="button" onClick={() => setCreateOpen(true)} className="gradient-border-btn">
          <Plus size={17} />
          <span>Create Quiz</span>
        </button>
      </div>

      {toastMsg && (
        <div className="glass-panel" style={{ padding: '12px 18px', borderColor: 'var(--emerald-accent)', color: 'var(--emerald-accent)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Existing Quizzes */}
      <div className="portal-equal-grid">
        {quizzes.map((q) => (
          <div key={q.id} className="glass-panel portal-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.76rem', color: 'var(--cyan-accent)', fontWeight: 700 }}>{q.courseName}</span>
              <span className={`pill-badge ${q.difficulty === 'Hard' ? 'badge-danger' : 'badge-positive'}`}>
                {q.difficulty}
              </span>
            </div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>{q.title}</h3>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {q.questions?.length || q.questionsCount} Questions • {q.durationMinutes} Mins • Pass: {q.passingScore}%
            </div>
          </div>
        ))}
      </div>

      {/* Student Quiz Submissions Table */}
      <div className="glass-panel portal-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Trophy size={18} color="#FBBF24" />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Student Quiz Results & Evaluations</h2>
        </div>

        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Assessment</th>
                <th>Date</th>
                <th>Score</th>
                <th>Evaluation</th>
              </tr>
            </thead>
            <tbody>
              {quizSubmissions.map((sub) => (
                <tr key={sub.id}>
                  <td style={{ fontWeight: 700 }}>{sub.studentName}</td>
                  <td>{sub.quizTitle}</td>
                  <td>{sub.submittedAt}</td>
                  <td style={{ fontWeight: 800, color: sub.score >= 70 ? 'var(--emerald-accent)' : '#FBBF24' }}>
                    {sub.score}%
                  </td>
                  <td>
                    <span className={`pill-badge ${sub.score >= 85 ? 'badge-positive' : sub.score >= 70 ? 'badge-cyan' : 'badge-warning'}`}>
                      {sub.score >= 85 ? 'Distinction' : sub.score >= 70 ? 'Passed' : 'Needs Review'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Quiz Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} maxWidth="650px">
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '14px' }}>Create New Quiz</h2>
        <form onSubmit={handlePublishQuiz} className="portal-form-grid">
          <div className="portal-field full">
            <label>Quiz Title</label>
            <input className="portal-input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Java Concurrency & Streams Checkpoint" />
          </div>
          <div className="portal-field">
            <label>Course</label>
            <select className="portal-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label>Difficulty & Duration</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select className="portal-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <input type="number" className="portal-input" style={{ width: '90px' }} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} title="Minutes" />
            </div>
          </div>

          <div className="portal-field full" style={{ gap: '14px', maxHeight: '320px', overflowY: 'auto', paddingRight: '4px' }}>
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="glass-panel" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.84rem', color: 'var(--cyan-accent)' }}>Question {qIdx + 1}</strong>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="portal-icon-btn danger"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <input
                  className="portal-input"
                  required
                  placeholder="Enter question prompt..."
                  value={q.question}
                  onChange={(e) => updateQuestionField(qIdx, 'question', e.target.value)}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {q.options.map((opt, oIdx) => (
                    <input
                      key={oIdx}
                      className="portal-input"
                      required
                      placeholder={`Option ${oIdx + 1}`}
                      value={opt}
                      onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                    />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.76rem' }}>Correct Option:</label>
                  <select
                    className="portal-select"
                    style={{ width: '141px', padding: '6px 10px' }}
                    value={q.correctAnswer}
                    onChange={(e) => updateQuestionField(qIdx, 'correctAnswer', Number(e.target.value))}
                  >
                    <option value={0}>Option 1</option>
                    <option value={1}>Option 2</option>
                    <option value={2}>Option 3</option>
                    <option value={3}>Option 4</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="portal-field full" style={{ flexDirection: 'row', justifyContent: 'space-between', gap: '10px' }}>
            <button type="button" onClick={addQuestionDraft}  className="glass-btn">
              <Plus size={15} />
              <span>Add Question</span>
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} className="glass-btn"  >Cancel</button>
              <button type="submit" className="gradient-border-btn">Publish Quiz</button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
