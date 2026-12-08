import { DEMO_COURSES } from '../data/demoCourses';
import { DEMO_ASSIGNMENTS } from '../data/demoAssignments';
import { DEMO_QUIZZES } from '../data/demoQuizzes';
import { DEMO_NOTES } from '../data/demoNotes';
import { DEMO_ANNOUNCEMENTS } from '../data/demoAnnouncements';
import { DEMO_ACHIEVEMENTS } from '../data/demoAchievements';
import { DEMO_PLANNER_TASKS } from '../data/demoPlanner';

export const STORAGE_KEYS = {
  USER: 'learnsphere_user',
  USERS_DB: 'learnsphere_users_db',
  COURSES: 'learnsphere_courses',
  ENROLLED: 'learnsphere_enrolled',
  ENROLLMENTS: 'learnsphere_enrollments',
  PROGRESS: 'learnsphere_progress',
  ASSIGNMENTS: 'learnsphere_assignments',
  QUIZZES: 'learnsphere_quizzes',
  QUIZ_SUBMISSIONS: 'learnsphere_quiz_submissions',
  NOTES: 'learnsphere_notes',
  ANNOUNCEMENTS: 'learnsphere_announcements',
  NOTIFICATIONS: 'learnsphere_notifications',
  ATTENDANCE: 'learnsphere_attendance',
  QR_CODES: 'learnsphere_qr_codes',
  ACTIVITIES: 'learnsphere_activities',
  PLATFORM_SETTINGS: 'learnsphere_platform_settings',
  THEME: 'learnsphere_theme',
  ACHIEVEMENTS: 'learnsphere_achievements',
  PLANNER: 'learnsphere_planner',
  BOOKMARKS: 'learnsphere_bookmarks',
  WATCH_LATER: 'learnsphere_watch_later',
  INTRO_SEEN: 'learnsphere_intro_seen',
  CART: 'learnsphere_cart'
};

export const DEFAULT_USER = {
  id: 'usr-vibhanshu',
  name: 'Vibhanshu Jain',
  email: 'vibhanshu@learnsphere.edu',
  password: 'student123',
  role: 'student',
  roleTitle: 'Student / Scholar',
  studentId: 'STU-2026-8849',
  branch: 'Computer Science & Engineering',
  semester: '6th Semester',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  bio: 'Passionate full-stack developer, algorithmic problem solver, and AI enthusiast aiming to build impactful educational tech.',
  gpa: '4.8',
  enrolledCourses: ['java-programming', 'react-development'],
  streak: 7,
  totalLearningHours: 28.5,
  status: 'Active',
  joinedAt: '2026-01-12'
};

export const DEFAULT_TEACHER = {
  id: 'tch-arvind',
  name: 'Dr. Arvind Sharma',
  email: 'arvind.sharma@learnsphere.edu',
  password: 'teacher123',
  role: 'teacher',
  roleTitle: 'Senior Professor & Lead Architect',
  studentId: 'FAC-2026-1042',
  department: 'Computer Science & Engineering',
  specialization: 'Enterprise Java, Distributed Systems & React',
  branch: 'Computer Science & Engineering',
  semester: 'Faculty Lead',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  bio: '15+ years in Enterprise Java, Spring Boot microservices, and Computer Science pedagogy.',
  rating: 4.9,
  assignedCourses: ['java-programming', 'react-development', 'data-structures'],
  streak: 24,
  status: 'Active',
  joinedAt: '2024-08-01'
};

export const DEFAULT_ADMIN = {
  id: 'adm-sarah',
  name: 'Dr. Sarah Vance',
  email: 'admin@learnsphere.edu',
  password: 'admin123',
  role: 'admin',
  roleTitle: 'Dean & Platform Administrator',
  studentId: 'ADM-2026-0001',
  department: 'Academic Affairs & Platform Governance',
  branch: 'Central Administration',
  semester: 'Executive Admin',
  avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  bio: 'Platform architect overseeing curriculum accreditation, faculty operations, student analytics, and institutional governance.',
  streak: 42,
  status: 'Active',
  joinedAt: '2024-01-01'
};

export const DEMO_ACCOUNTS = {
  student: {
    email: DEFAULT_USER.email,
    password: DEFAULT_USER.password,
    label: 'Student Portal',
    name: DEFAULT_USER.name
  },
  teacher: {
    email: DEFAULT_TEACHER.email,
    password: DEFAULT_TEACHER.password,
    label: 'Teacher Portal',
    name: DEFAULT_TEACHER.name
  },
  admin: {
    email: DEFAULT_ADMIN.email,
    password: DEFAULT_ADMIN.password,
    label: 'Admin Portal',
    name: DEFAULT_ADMIN.name
  }
};

export const INITIAL_USERS_DB = [
  DEFAULT_ADMIN,
  DEFAULT_TEACHER,
  {
    id: 'tch-maya',
    name: 'Prof. Maya Lin',
    email: 'maya.lin@learnsphere.edu',
    password: 'teacher123',
    role: 'teacher',
    roleTitle: 'Associate Professor (AI & Python)',
    studentId: 'FAC-2026-1088',
    department: 'Data Science & AI',
    specialization: 'Python, Machine Learning & Automation',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
    bio: 'Researcher in applied machine learning and Python automation pipelines.',
    rating: 4.8,
    assignedCourses: ['python-fundamentals', 'database-management'],
    status: 'Active',
    joinedAt: '2025-01-15'
  },
  {
    id: 'tch-aiden',
    name: 'Aiden Scott',
    email: 'aiden.scott@learnsphere.edu',
    password: 'teacher123',
    role: 'teacher',
    roleTitle: 'Principal Full-Stack Instructor',
    studentId: 'FAC-2026-1120',
    department: 'Web Engineering',
    specialization: 'Full-Stack Web, UI Architecture & Cloud',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    bio: 'Industry veteran building high-scale web systems and teaching modern frontend engineering.',
    rating: 4.9,
    assignedCourses: ['web-development'],
    status: 'Active',
    joinedAt: '2025-03-10'
  },
  DEFAULT_USER,
  {
    id: 'stu-elena',
    name: 'Elena Rostova',
    email: 'elena@learnsphere.edu',
    password: 'student123',
    role: 'student',
    roleTitle: 'Student / Scholar',
    studentId: 'STU-2026-8812',
    branch: 'Artificial Intelligence & Data Science',
    semester: '6th Semester',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    bio: 'Deep learning fellow exploring neural architectures and distributed systems.',
    gpa: '4.9',
    enrolledCourses: ['java-programming', 'python-fundamentals', 'data-structures'],
    streak: 34,
    totalLearningHours: 54.0,
    status: 'Active',
    joinedAt: '2026-01-10'
  },
  {
    id: 'stu-marcus',
    name: 'Marcus Chen',
    email: 'marcus@learnsphere.edu',
    password: 'student123',
    role: 'student',
    roleTitle: 'Student / Scholar',
    studentId: 'STU-2026-8831',
    branch: 'Computer Science & Engineering',
    semester: '6th Semester',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
    bio: 'Systems architect focused on concurrency, databases, and backend scalability.',
    gpa: '4.7',
    enrolledCourses: ['react-development', 'database-management', 'web-development'],
    streak: 28,
    totalLearningHours: 46.5,
    status: 'Active',
    joinedAt: '2026-01-14'
  },
  {
    id: 'stu-aaliyah',
    name: 'Aaliyah Patel',
    email: 'aaliyah@learnsphere.edu',
    password: 'student123',
    role: 'student',
    roleTitle: 'Student / Scholar',
    studentId: 'STU-2026-8864',
    branch: 'Information Technology',
    semester: '4th Semester',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&auto=format&fit=crop&q=80',
    bio: 'DSA enthusiast and UI/UX builder passionate about accessible software.',
    gpa: '4.8',
    enrolledCourses: ['java-programming', 'data-structures', 'react-development'],
    streak: 21,
    totalLearningHours: 39.0,
    status: 'Active',
    joinedAt: '2026-02-02'
  }
];

export const INITIAL_ENROLLMENTS = [
  { id: 'enr-1', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', enrolledAt: '2026-08-18', amount: 49.99, status: 'Active' },
  { id: 'enr-2', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', courseId: 'react-development', courseTitle: 'React 19 & Next-Gen Frontend Engineering', enrolledAt: '2026-08-22', amount: 59.99, status: 'Active' },
  { id: 'enr-3', studentId: 'stu-elena', studentName: 'Elena Rostova', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', enrolledAt: '2026-08-15', amount: 49.99, status: 'Active' },
  { id: 'enr-4', studentId: 'stu-elena', studentName: 'Elena Rostova', courseId: 'python-fundamentals', courseTitle: 'Python 3 Fundamentals & Automation', enrolledAt: '2026-08-19', amount: 44.99, status: 'Active' },
  { id: 'enr-5', studentId: 'stu-marcus', studentName: 'Marcus Chen', courseId: 'react-development', courseTitle: 'React 19 & Next-Gen Frontend Engineering', enrolledAt: '2026-08-25', amount: 59.99, status: 'Active' },
  { id: 'enr-6', studentId: 'stu-marcus', studentName: 'Marcus Chen', courseId: 'database-management', courseTitle: 'Database Management & Modern SQL Architecture', enrolledAt: '2026-09-02', amount: 54.99, status: 'Active' },
  { id: 'enr-7', studentId: 'stu-aaliyah', studentName: 'Aaliyah Patel', courseId: 'data-structures', courseTitle: 'Data Structures & Algorithms in Depth', enrolledAt: '2026-09-04', amount: 64.99, status: 'Active' },
  { id: 'enr-8', studentId: 'stu-aaliyah', studentName: 'Aaliyah Patel', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', enrolledAt: '2026-09-06', amount: 49.99, status: 'Active' }
];

const nowMs = Date.now();
export const INITIAL_QR_CODES = [
  {
    id: 'qr-att-java-live',
    code: 'ATT-JAVA-2026',
    type: 'attendance',
    courseId: 'java-programming',
    courseTitle: 'Java Programming Masterclass',
    title: 'Lecture 12: Multithreading & Concurrency Lab',
    createdBy: 'Dr. Arvind Sharma',
    createdAt: new Date(nowMs - 15 * 60 * 1000).toISOString(),
    expiresAt: new Date(nowMs + 1000 * 60 * 60 * 24 * 7).toISOString(),
    isActive: true,
    scansCount: 3
  },
  {
    id: 'qr-att-react-live',
    code: 'ATT-REACT-904',
    type: 'attendance',
    courseId: 'react-development',
    courseTitle: 'React 19 & Next-Gen Frontend Engineering',
    title: 'Workshop: Custom Hooks & Performance Memoization',
    createdBy: 'Dr. Arvind Sharma',
    createdAt: new Date(nowMs - 30 * 60 * 1000).toISOString(),
    expiresAt: new Date(nowMs + 1000 * 60 * 60 * 24 * 7).toISOString(),
    isActive: true,
    scansCount: 2
  },
  {
    id: 'qr-att-expired',
    code: 'ATT-OLD-101',
    type: 'attendance',
    courseId: 'java-programming',
    courseTitle: 'Java Programming Masterclass',
    title: 'Lecture 04: Loops & Iterative Processing (Expired)',
    createdBy: 'Dr. Arvind Sharma',
    createdAt: new Date(nowMs - 1000 * 60 * 60 * 48).toISOString(),
    expiresAt: new Date(nowMs - 1000 * 60 * 60 * 24).toISOString(),
    isActive: true,
    scansCount: 18
  },
  {
    id: 'qr-crs-java',
    code: 'CRS-JAVA-INFO',
    type: 'course',
    courseId: 'java-programming',
    courseTitle: 'Java Programming Masterclass',
    title: 'Course Info & Instant Syllabus QR',
    createdBy: 'Dr. Sarah Vance',
    createdAt: new Date(nowMs - 1000 * 60 * 60 * 72).toISOString(),
    expiresAt: null,
    isActive: true,
    scansCount: 42
  },
  {
    id: 'qr-crs-react',
    code: 'CRS-REACT-INFO',
    type: 'course',
    courseId: 'react-development',
    courseTitle: 'React 19 & Next-Gen Frontend Engineering',
    title: 'Course Info & Instant Syllabus QR',
    createdBy: 'Dr. Sarah Vance',
    createdAt: new Date(nowMs - 1000 * 60 * 60 * 72).toISOString(),
    expiresAt: null,
    isActive: true,
    scansCount: 37
  }
];

export const INITIAL_ATTENDANCE = [
  { id: 'att-1', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', sessionTitle: 'Lecture 10: Collections Framework', qrCode: 'ATT-JAVA-2010', date: '2026-10-01', status: 'Present', method: 'QR Check-In', timestamp: '10:02 AM' },
  { id: 'att-2', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', sessionTitle: 'Lecture 11: Stream API & Lambdas', qrCode: 'ATT-JAVA-2011', date: '2026-10-03', status: 'Present', method: 'QR Check-In', timestamp: '10:04 AM' },
  { id: 'att-3', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', courseId: 'react-development', courseTitle: 'React 19 & Next-Gen Frontend Engineering', sessionTitle: 'Session 08: Context & State Patterns', qrCode: 'ATT-REACT-808', date: '2026-10-02', status: 'Present', method: 'QR Check-In', timestamp: '02:01 PM' },
  { id: 'att-4', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', courseId: 'react-development', courseTitle: 'React 19 & Next-Gen Frontend Engineering', sessionTitle: 'Session 09: Server Actions Intro', qrCode: 'ATT-REACT-809', date: '2026-10-04', status: 'Late', method: 'Manual Faculty Mark', timestamp: '02:18 PM' },
  { id: 'att-5', studentId: 'stu-elena', studentName: 'Elena Rostova', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', sessionTitle: 'Lecture 11: Stream API & Lambdas', qrCode: 'ATT-JAVA-2011', date: '2026-10-03', status: 'Present', method: 'QR Check-In', timestamp: '10:01 AM' },
  { id: 'att-6', studentId: 'stu-marcus', studentName: 'Marcus Chen', courseId: 'react-development', courseTitle: 'React 19 & Next-Gen Frontend Engineering', sessionTitle: 'Session 08: Context & State Patterns', qrCode: 'ATT-REACT-808', date: '2026-10-02', status: 'Present', method: 'QR Check-In', timestamp: '02:00 PM' },
  { id: 'att-7', studentId: 'stu-aaliyah', studentName: 'Aaliyah Patel', courseId: 'java-programming', courseTitle: 'Java Programming Masterclass', sessionTitle: 'Lecture 11: Stream API & Lambdas', qrCode: 'ATT-JAVA-2011', date: '2026-10-03', status: 'Absent', method: 'Manual Faculty Mark', timestamp: '10:15 AM' }
];

export const INITIAL_QUIZ_SUBMISSIONS = [
  { id: 'qs-1', quizId: 'quiz-react-hooks', quizTitle: 'React 19 Hooks, State & Component Architecture', courseId: 'react-development', studentId: 'usr-vibhanshu', studentName: 'Vibhanshu Jain', score: 80, submittedAt: '2026-10-02' },
  { id: 'qs-2', quizId: 'quiz-java-oop', quizTitle: 'Java OOP & Memory Architecture Assessment', courseId: 'java-programming', studentId: 'stu-elena', studentName: 'Elena Rostova', score: 94, submittedAt: '2026-10-03' },
  { id: 'qs-3', quizId: 'quiz-react-hooks', quizTitle: 'React 19 Hooks, State & Component Architecture', courseId: 'react-development', studentId: 'stu-marcus', studentName: 'Marcus Chen', score: 88, submittedAt: '2026-10-03' },
  { id: 'qs-4', quizId: 'quiz-java-oop', quizTitle: 'Java OOP & Memory Architecture Assessment', courseId: 'java-programming', studentId: 'stu-aaliyah', studentName: 'Aaliyah Patel', score: 85, submittedAt: '2026-10-04' }
];

export const INITIAL_ACTIVITIES = [
  { id: 'act-1', actor: 'Dr. Arvind Sharma', role: 'teacher', action: 'Generated live attendance QR ATT-JAVA-2026 for Java Programming Masterclass', time: '15 mins ago', type: 'qr' },
  { id: 'act-2', actor: 'Vibhanshu Jain', role: 'student', action: 'Completed React 19 Hooks Quiz with 80% accuracy', time: '2 hours ago', type: 'quiz' },
  { id: 'act-3', actor: 'Dr. Sarah Vance', role: 'admin', action: 'Published Autumn 2026 Mid-Semester Examination Guidelines', time: '4 hours ago', type: 'announcement' },
  { id: 'act-4', actor: 'Elena Rostova', role: 'student', action: 'Enrolled in Data Structures & Algorithms in Depth', time: 'Yesterday', type: 'enrollment' }
];

export const INITIAL_PLATFORM_SETTINGS = {
  platformName: 'LearnSphere',
  tagline: 'Learn. Explore. Grow.',
  institutionName: 'LearnSphere Institute of Technology',
  academicTerm: 'Autumn 2026',
  defaultQrExpiryMinutes: 30,
  allowSelfEnrollment: true,
  allowGuestPreview: true,
  maintenanceMode: false,
  supportEmail: 'support@learnsphere.edu'
};

export function getStoredData(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return fallback;
  }
}

export function setStoredData(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to localStorage:`, e);
  }
}

// Reset all demo data to fresh initial state
export function resetDemoData() {
  localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(INITIAL_USERS_DB));
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(DEMO_COURSES));
  localStorage.setItem(STORAGE_KEYS.ENROLLED, JSON.stringify(['java-programming', 'react-development']));
  localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify(INITIAL_ENROLLMENTS));
  localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(DEMO_ASSIGNMENTS));
  localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(DEMO_QUIZZES));
  localStorage.setItem(STORAGE_KEYS.QUIZ_SUBMISSIONS, JSON.stringify(INITIAL_QUIZ_SUBMISSIONS));
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(DEMO_NOTES));
  localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(DEMO_ANNOUNCEMENTS));
  localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(DEMO_ACHIEVEMENTS));
  localStorage.setItem(STORAGE_KEYS.PLANNER, JSON.stringify(DEMO_PLANNER_TASKS));
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(INITIAL_ATTENDANCE));
  localStorage.setItem(STORAGE_KEYS.QR_CODES, JSON.stringify(INITIAL_QR_CODES));
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
  localStorage.setItem(STORAGE_KEYS.PLATFORM_SETTINGS, JSON.stringify(INITIAL_PLATFORM_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(['react-l7', 'java-l10']));
  localStorage.setItem(STORAGE_KEYS.WATCH_LATER, JSON.stringify(['dsa-l6', 'db-l4']));
}
