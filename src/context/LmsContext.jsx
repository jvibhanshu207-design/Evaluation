import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  STORAGE_KEYS,
  INITIAL_USERS_DB,
  INITIAL_ENROLLMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_QR_CODES,
  INITIAL_QUIZ_SUBMISSIONS,
  INITIAL_ACTIVITIES,
  INITIAL_PLATFORM_SETTINGS,
  getStoredData,
  setStoredData
} from '../utils/storage';
import { DEMO_ASSIGNMENTS } from '../data/demoAssignments';
import { DEMO_QUIZZES } from '../data/demoQuizzes';
import { DEMO_ANNOUNCEMENTS } from '../data/demoAnnouncements';
import { useCourses } from './CourseContext';
import { sound } from '../utils/sound';

const LmsContext = createContext();

export function LmsProvider({ children }) {
  const { courses, findCourse } = useCourses();

  const [usersDb, setUsersDb] = useState(() =>
    getStoredData(STORAGE_KEYS.USERS_DB, INITIAL_USERS_DB)
  );
  const [enrollments, setEnrollments] = useState(() =>
    getStoredData(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS)
  );
  const [assignments, setAssignments] = useState(() =>
    getStoredData(STORAGE_KEYS.ASSIGNMENTS, DEMO_ASSIGNMENTS)
  );
  const [quizzes, setQuizzes] = useState(() =>
    getStoredData(STORAGE_KEYS.QUIZZES, DEMO_QUIZZES)
  );
  const [quizSubmissions, setQuizSubmissions] = useState(() =>
    getStoredData(STORAGE_KEYS.QUIZ_SUBMISSIONS, INITIAL_QUIZ_SUBMISSIONS)
  );
  const [attendance, setAttendance] = useState(() =>
    getStoredData(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE)
  );
  const [qrCodes, setQrCodes] = useState(() =>
    getStoredData(STORAGE_KEYS.QR_CODES, INITIAL_QR_CODES)
  );
  const [announcements, setAnnouncements] = useState(() =>
    getStoredData(STORAGE_KEYS.ANNOUNCEMENTS, DEMO_ANNOUNCEMENTS)
  );
  const [activities, setActivities] = useState(() =>
    getStoredData(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES)
  );
  const [platformSettings, setPlatformSettings] = useState(() =>
    getStoredData(STORAGE_KEYS.PLATFORM_SETTINGS, INITIAL_PLATFORM_SETTINGS)
  );

  useEffect(() => setStoredData(STORAGE_KEYS.USERS_DB, usersDb), [usersDb]);
  useEffect(() => setStoredData(STORAGE_KEYS.ENROLLMENTS, enrollments), [enrollments]);
  useEffect(() => setStoredData(STORAGE_KEYS.ASSIGNMENTS, assignments), [assignments]);
  useEffect(() => setStoredData(STORAGE_KEYS.QUIZZES, quizzes), [quizzes]);
  useEffect(() => setStoredData(STORAGE_KEYS.QUIZ_SUBMISSIONS, quizSubmissions), [quizSubmissions]);
  useEffect(() => setStoredData(STORAGE_KEYS.ATTENDANCE, attendance), [attendance]);
  useEffect(() => setStoredData(STORAGE_KEYS.QR_CODES, qrCodes), [qrCodes]);
  useEffect(() => setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, announcements), [announcements]);
  useEffect(() => setStoredData(STORAGE_KEYS.ACTIVITIES, activities), [activities]);
  useEffect(() => setStoredData(STORAGE_KEYS.PLATFORM_SETTINGS, platformSettings), [platformSettings]);

  const students = usersDb.filter((u) => u.role === 'student');
  const teachers = usersDb.filter((u) => u.role === 'teacher');

  const logActivity = useCallback((actor, role, action, type = 'general') => {
    const entry = {
      id: `act-${Date.now()}`,
      actor,
      role,
      action,
      time: 'Just now',
      type
    };
    setActivities((prev) => [entry, ...prev].slice(0, 25));
  }, []);

  // User CRUD (Students & Teachers)
  const addUserRecord = (userData) => {
    const newUser = {
      id: `${userData.role === 'teacher' ? 'tch' : 'stu'}-${Date.now()}`,
      studentId:
        userData.role === 'teacher'
          ? `FAC-2026-${Math.floor(1000 + Math.random() * 9000)}`
          : `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      password: userData.password || (userData.role === 'teacher' ? 'teacher123' : 'student123'),
      roleTitle: userData.role === 'teacher' ? 'Faculty Instructor' : 'Student / Scholar',
      avatar:
        userData.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      streak: 1,
      totalLearningHours: 0,
      gpa: '4.5',
      rating: 4.8,
      status: 'Active',
      joinedAt: new Date().toISOString().split('T')[0],
      ...userData
    };
    setUsersDb((prev) => [newUser, ...prev]);
    logActivity('Admin', 'admin', `Added new ${newUser.role}: ${newUser.name}`, 'user');
    sound.playSuccess();
    return newUser;
  };

  const updateUserRecord = (userId, updates) => {
    setUsersDb((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
    sound.playClick();
  };

  const deleteUserRecord = (userId) => {
    setUsersDb((prev) => prev.filter((u) => u.id !== userId));
    setEnrollments((prev) => prev.filter((e) => e.studentId !== userId));
    sound.playClick();
  };

  // Enrollments CRUD
  const addEnrollmentRecord = ({ studentId, courseId, amount }) => {
    const student = usersDb.find((u) => u.id === studentId);
    const course = findCourse(courseId);
    if (!student || !course) return null;

    const exists = enrollments.some(
      (e) => e.studentId === studentId && e.courseId === courseId
    );
    if (exists) return null;

    const record = {
      id: `enr-${Date.now()}`,
      studentId,
      studentName: student.name,
      courseId,
      courseTitle: course.title,
      enrolledAt: new Date().toISOString().split('T')[0],
      amount: Number(amount ?? course.price ?? 49.99),
      status: 'Active'
    };
    setEnrollments((prev) => [record, ...prev]);
    logActivity(student.name, 'student', `Enrolled in ${course.title}`, 'enrollment');
    sound.playSuccess();
    return record;
  };

  const removeEnrollmentRecord = (enrollmentId) => {
    setEnrollments((prev) => prev.filter((e) => e.id !== enrollmentId));
    sound.playClick();
  };

  // Assignments CRUD & Grading
  const createAssignment = (asgInput) => {
    const course = findCourse(asgInput.courseId);
    const newAsg = {
      id: `asg-${Date.now()}`,
      title: asgInput.title,
      courseId: asgInput.courseId,
      courseName: course ? course.title : asgInput.courseName || 'General Course',
      dueDate: asgInput.dueDate || 'In 7 days',
      marks: Number(asgInput.marks || 25),
      status: 'Pending',
      grade: null,
      feedback: null,
      submittedAt: null,
      submissionText: '',
      description: asgInput.description || '',
      instructions: asgInput.instructions || ['Complete and submit your solution before the deadline.']
    };
    setAssignments((prev) => [newAsg, ...prev]);
    logActivity('Instructor', 'teacher', `Created assignment "${newAsg.title}"`, 'assignment');
    sound.playSuccess();
    return newAsg;
  };

  const submitAssignment = (asgId, text, fileName) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === asgId
          ? {
              ...a,
              status: 'Submitted',
              submittedAt: new Date().toISOString(),
              submissionText: text,
              fileName: fileName || 'assignment_submission.zip'
            }
          : a
      )
    );
    logActivity('Student', 'student', 'Submitted coursework assignment', 'assignment');
    sound.playSuccess();
  };

  const gradeAssignment = (asgId, grade, feedback) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === asgId
          ? {
              ...a,
              status: 'Graded',
              grade: Number(grade),
              feedback: feedback || 'Evaluated by instructor.'
            }
          : a
      )
    );
    logActivity('Instructor', 'teacher', `Graded assignment (${grade} pts)`, 'assignment');
    sound.playSuccess();
  };

  // Quizzes CRUD
  const createQuiz = (quizInput) => {
    const course = findCourse(quizInput.courseId);
    const newQuiz = {
      id: `quiz-${Date.now()}`,
      title: quizInput.title,
      courseId: quizInput.courseId,
      courseName: course ? course.title : 'General Course',
      durationMinutes: Number(quizInput.durationMinutes || 10),
      passingScore: Number(quizInput.passingScore || 70),
      questionsCount: quizInput.questions?.length || 1,
      difficulty: quizInput.difficulty || 'Medium',
      bestScore: null,
      completed: false,
      questions: quizInput.questions || []
    };
    setQuizzes((prev) => [newQuiz, ...prev]);
    logActivity('Instructor', 'teacher', `Published quiz "${newQuiz.title}"`, 'quiz');
    sound.playSuccess();
    return newQuiz;
  };

  const recordQuizAttempt = (quizId, scorePct, studentUser) => {
    let quizMeta = null;
    setQuizzes((prev) =>
      prev.map((q) => {
        if (q.id !== quizId) return q;
        quizMeta = q;
        return {
          ...q,
          completed: true,
          bestScore: Math.max(q.bestScore || 0, scorePct),
          lastAttemptScore: scorePct
        };
      })
    );

    if (studentUser) {
      const sub = {
        id: `qs-${Date.now()}`,
        quizId,
        quizTitle: quizMeta?.title || 'Assessment Quiz',
        courseId: quizMeta?.courseId || '',
        studentId: studentUser.id,
        studentName: studentUser.name,
        score: scorePct,
        submittedAt: new Date().toISOString().split('T')[0]
      };
      setQuizSubmissions((prev) => [sub, ...prev]);
      logActivity(studentUser.name, 'student', `Scored ${scorePct}% on ${sub.quizTitle}`, 'quiz');
    }
  };

  // Announcements
  const publishAnnouncement = (annInput) => {
    const newAnn = {
      id: `ann-${Date.now()}`,
      title: annInput.title,
      category: annInput.category || 'Academic',
      priority: annInput.priority || 'High',
      audience: annInput.audience || 'All Users',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      timestamp: new Date().toISOString(),
      read: false,
      author: annInput.author || 'LearnSphere Administration',
      summary: annInput.summary || annInput.content?.slice(0, 110) || '',
      content: annInput.content || ''
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    logActivity(newAnn.author, 'admin', `Published announcement: ${newAnn.title}`, 'announcement');
    sound.playSuccess();
    return newAnn;
  };

  const deleteAnnouncement = (annId) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== annId));
  };

  // QR Code Generation & Validation
  const createQRCode = ({ type, courseId, title, createdBy, expiryMinutes = 30 }) => {
    const course = findCourse(courseId);
    const prefix = type === 'attendance' ? 'ATT' : 'CRS';
    const shortCourse = (courseId || 'GEN').split('-')[0].toUpperCase().slice(0, 5);
    const rand = Math.floor(100 + Math.random() * 900);
    const code = `${prefix}-${shortCourse}-${rand}`;
    const now = Date.now();
    const expiresAt =
      type === 'attendance' && expiryMinutes > 0
        ? new Date(now + expiryMinutes * 60 * 1000).toISOString()
        : null;

    const qrObj = {
      id: `qr-${now}`,
      code,
      type,
      courseId: course?.id || courseId,
      courseTitle: course?.title || 'LearnSphere Course',
      title: title || (type === 'attendance' ? 'Live Class Session' : 'Course Information QR'),
      createdBy: createdBy || 'Instructor',
      createdAt: new Date(now).toISOString(),
      expiresAt,
      isActive: true,
      scansCount: 0
    };

    setQrCodes((prev) => [qrObj, ...prev]);
    logActivity(qrObj.createdBy, 'teacher', `Generated ${type} QR code ${code}`, 'qr');
    sound.playSuccess();
    return qrObj;
  };

  const toggleQRCodeStatus = (qrId) => {
    setQrCodes((prev) =>
      prev.map((q) => (q.id === qrId ? { ...q, isActive: !q.isActive } : q))
    );
    sound.playClick();
  };

  const deleteQRCode = (qrId) => {
    setQrCodes((prev) => prev.filter((q) => q.id !== qrId));
    sound.playClick();
  };

  const resolveQRCode = useCallback(
    (rawInput, currentUser) => {
      let cleanCode = String(rawInput || '').trim();
      // Support JSON or pipe-delimited payloads
      if (cleanCode.startsWith('{')) {
        try {
          const parsed = JSON.parse(cleanCode);
          cleanCode = parsed.code || cleanCode;
        } catch {
          // keep raw
        }
      } else if (cleanCode.includes('|')) {
        const parts = cleanCode.split('|');
        cleanCode = parts[2] || parts[parts.length - 1];
      }

      const normalized = cleanCode.toUpperCase();
      const qr = qrCodes.find((q) => q.code.toUpperCase() === normalized);

      if (!qr) {
        return {
          valid: false,
          expired: false,
          title: 'Invalid QR / Attendance Code',
          message: `No matching LearnSphere QR code found for "${cleanCode}". Please double-check the code with your instructor.`
        };
      }

      if (!qr.isActive) {
        return {
          valid: false,
          expired: true,
          title: 'QR Code Deactivated',
          message: `Code ${qr.code} has been deactivated by the administrator or instructor.`
        };
      }

      if (qr.expiresAt && Date.now() > new Date(qr.expiresAt).getTime()) {
        return {
          valid: false,
          expired: true,
          title: 'QR Code Expired',
          message: `Attendance code ${qr.code} (${qr.title}) expired on ${new Date(qr.expiresAt).toLocaleString()}. Ask your instructor for an active session QR.`
        };
      }

      // Course Info QR
      if (qr.type === 'course') {
        const course = findCourse(qr.courseId) || courses.find((c) => c.id === qr.courseId);
        setQrCodes((prev) =>
          prev.map((item) =>
            item.id === qr.id ? { ...item, scansCount: (item.scansCount || 0) + 1 } : item
          )
        );
        return {
          valid: true,
          type: 'course',
          title: `Course Verified: ${course?.title || qr.courseTitle}`,
          message: `Scanned course info QR (${qr.code}). You can inspect syllabus details and enroll directly.`,
          course
        };
      }

      // Attendance QR
      const actorId = currentUser?.id || 'usr-vibhanshu';
      const actorName = currentUser?.name || 'Vibhanshu Jain';
      const alreadyMarked = attendance.some(
        (a) => a.studentId === actorId && a.qrCode === qr.code
      );

      if (alreadyMarked) {
        return {
          valid: true,
          type: 'attendance',
          title: 'Attendance Already Recorded',
          message: `You have already checked in for "${qr.title}" (${qr.courseTitle}) using ${qr.code}.`
        };
      }

      const newAtt = {
        id: `att-${Date.now()}`,
        studentId: actorId,
        studentName: actorName,
        courseId: qr.courseId,
        courseTitle: qr.courseTitle,
        sessionTitle: qr.title,
        qrCode: qr.code,
        date: new Date().toISOString().split('T')[0],
        status: 'Present',
        method: 'QR Check-In',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setAttendance((prev) => [newAtt, ...prev]);
      setQrCodes((prev) =>
        prev.map((item) =>
          item.id === qr.id ? { ...item, scansCount: (item.scansCount || 0) + 1 } : item
        )
      );
      logActivity(actorName, 'student', `Checked in via QR ${qr.code} (${qr.courseTitle})`, 'attendance');

      return {
        valid: true,
        type: 'attendance',
        title: 'Attendance Marked: Present ✓',
        message: `${actorName} checked in to ${qr.courseTitle} — "${qr.title}" at ${newAtt.timestamp}.`
      };
    },
    [qrCodes, attendance, findCourse, courses, logActivity]
  );

  const markManualAttendance = ({ studentId, courseId, sessionTitle, status }) => {
    const student = usersDb.find((u) => u.id === studentId);
    const course = findCourse(courseId);
    if (!student || !course) return null;

    const record = {
      id: `att-${Date.now()}`,
      studentId,
      studentName: student.name,
      courseId,
      courseTitle: course.title,
      sessionTitle: sessionTitle || 'Faculty Attendance Roll Call',
      qrCode: 'MANUAL',
      date: new Date().toISOString().split('T')[0],
      status: status || 'Present',
      method: 'Manual Faculty Mark',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setAttendance((prev) => [record, ...prev]);
    sound.playSuccess();
    return record;
  };

  const updatePlatformSettings = (updates) => {
    setPlatformSettings((prev) => ({ ...prev, ...updates }));
    sound.playSuccess();
  };

  return (
    <LmsContext.Provider
      value={{
        usersDb,
        students,
        teachers,
        addUserRecord,
        updateUserRecord,
        deleteUserRecord,
        enrollments,
        addEnrollmentRecord,
        removeEnrollmentRecord,
        assignments,
        setAssignments,
        createAssignment,
        submitAssignment,
        gradeAssignment,
        quizzes,
        setQuizzes,
        createQuiz,
        quizSubmissions,
        recordQuizAttempt,
        attendance,
        markManualAttendance,
        qrCodes,
        createQRCode,
        toggleQRCodeStatus,
        deleteQRCode,
        resolveQRCode,
        announcements,
        publishAnnouncement,
        deleteAnnouncement,
        activities,
        logActivity,
        platformSettings,
        updatePlatformSettings
      }}
    >
      {children}
    </LmsContext.Provider>
  );
}

export function useLms() {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used within LmsProvider');
  return ctx;
}
