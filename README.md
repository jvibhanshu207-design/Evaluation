# LearnSphere — Intelligent EdTech Learning Management System (Capstone Edition)

LearnSphere is a modern, full-featured EdTech Learning Management System (LMS) built with **React 19**, **Vite 8**, **React Router v7**, **Lucide Icons**, and **Web Audio API**, featuring three completely separated role-based portals (**Student**, **Teacher**, and **Admin**), a **space-inspired orbital login experience**, **real-time QR code generation and verification**, and **persistent `localStorage` state**.

---

## Demo Login Credentials (Frontend Mock Auth)

> **Security Note:** Authentication in this demo runs locally in the browser using `localStorage` (`src/context/AuthContext.jsx` & `src/utils/storage.js`). It is designed for interactive capstone demonstration and is **not** production-grade server authentication.

| Portal | Login URL | Email | Password |
| :--- | :--- | :--- | :--- |
| **Student Portal** | `/login/student` | `vibhanshu@learnsphere.edu` | `student123` |
| **Teacher Portal** | `/login/teacher` | `arvind.sharma@learnsphere.edu` | `teacher123` |
| **Admin Portal** | `/login/admin` | `admin@learnsphere.edu` | `admin123` |

One-click **"Instant Demo Login"** buttons are also available on `/` and `/login`.

---

## Implemented Architecture & Features

### 1. Premium Orbital Space Entry & Global Cosmic Background
- **Continuous Orbital Animation (`OrbitalSpaceBackground.jsx`):** Twinkling stars, shooting stars, nebula glows, rotating planetary rings, and orbiting particles run continuously until user interaction (with manual Live/Pause toggle and `prefers-reduced-motion` support).
- **Ambient Space Audio (`sound.js`):** Optional Web Audio API cosmic drone pad with user-controlled playback toggle on the login screen.
- **Workspace Cosmic Background (`CosmicBackground.jsx`):** Subtle animated starfield, aurora lighting, and geometric grid behind the main application shell in both Dark and Light themes.

### 2. Three Role-Based Portals & RBAC (`ProtectedRoute.jsx`)
- **Student Portal (`/dashboard`):**
  - Personalized welcome banner, animated stats, learning streak, course recommendations, and recent activity feed.
  - Enrolled courses (`/my-courses`, `/my-learning`), Course Marketplace (`/courses`, `/checkout`), and YouTube Classroom (`/learn/:courseId`) with **downloadable study materials** and **Course Info QR**.
  - **Attendance & QR Check-In (`/attendance`):** Scan via camera (`BarcodeDetector`) or enter attendance codes manually; validates active, expired (`ATT-OLD-101`), and invalid (`INVALID-999`) codes.
  - **Assignments (`/assignments`), Quizzes (`/quizzes`), Certificates (`/certificates`), Study Notes (`/notes`), Progress Analytics (`/progress`), Smart Learning (`/smart-learning`), Focus Room (`/focus-room`), Planner (`/planner`), and Achievements/Leaderboard (`/achievements`).**
- **Teacher Portal (`/teacher`):**
  - Instructor dashboard with engagement charts and grading queue.
  - **Course & Material Studio (`/teacher/courses`):** Create, edit, and delete courses; add YouTube video lessons; upload/delete study materials.
  - **Assignments & Grading (`/teacher/assignments`):** Create assignments, inspect student submissions, assign grades and feedback.
  - **Quizzes & Scores (`/teacher/quizzes`):** Author multi-choice quizzes and review student scores.
  - **Student Roster (`/teacher/students`):** Monitor enrolled students and record GPA/remarks.
  - **Attendance & QR Generator (`/teacher/attendance`):** Generate time-limited attendance QR codes, preview/download PNGs, toggle active status, and record manual roll calls.
- **Admin Portal (`/admin`):**
  - Executive dashboard with animated student, teacher, course, revenue, and attendance metrics.
  - **Student & Teacher Management (`/admin/students`, `/admin/teachers`):** Full Add / Edit / View / Delete CRUD.
  - **Course & Enrollment Management (`/admin/courses`, `/admin/enrollments`):** Manage catalog, pricing, Course Info QRs, and manual enrollments.
  - **Attendance Monitor (`/admin/attendance`), Reports & CSV Export (`/admin/reports`), Announcements Publisher (`/admin/announcements`), Central QR Registry (`/admin/qr-codes`), and Platform Settings (`/admin/settings`).**

### 3. Pure-JS QR Code Engine (`src/utils/qrCode.js`)
- Generates spec-compliant ISO/IEC 18004 QR matrices (Versions 1–10, Level M, Reed-Solomon error correction) with **zero external dependencies**, rendered to crisp SVG and downloadable high-res PNGs.

### 4. REST APIs, Performance, Testing & Deployment Readiness
- **Third-Party REST API Hub (`/developer-hub`):** GitHub Profile & Repository Viewer + OpenLibrary Book Search powered by `fetchWithRetry` (`src/services/apiClient.js`) with timeout, exponential backoff retry, loading states, error recovery, debounced search (`src/hooks/useDebounce.js`), sort, filter, and pagination/load-more.
- **Course Catalog Patterns (`/courses`):** Debounced search, category filters, multi-criteria sort, and toggleable **Pagination** vs **Infinite Scroll** (`IntersectionObserver`).
- **Validated Registration (`/signup`):** Real-time field validation, password strength meter, confirm password check, and global toast notifications (`ToastContext.jsx`).
- **Performance & Resilience:** Route-level `React.lazy()` + `Suspense` code splitting, `React.memo` on `StatCard` and `CourseCard`, `manualChunks` in `vite.config.js`, and a global `ErrorBoundary`.
- **Automated Test Suite (`npm test`):** Jest + React Testing Library unit, integration, and UI tests in `src/tests/unit.test.js` and `src/tests/dashboardSet.test.jsx`.
- **Production Deployment:** Configured via `src/config/env.js` (`import.meta.env`), `.env.example`, `vercel.json`, and `netlify.toml`.

---

## Setup & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev

# 3. Run Jest + React Testing Library test suite
npm test

# 4. Run linter and production build
npm run lint
npm run build
```

---

## Final Viva Demonstration Flow (Recommended)

1. **Entry & Orbital Login (`/`):** Show the animated orbital space background, toggle Ambient Audio & Dark/Light theme, then interact with the role cards (**Student**, **Teacher**, **Admin**).
2. **Teacher Flow (`/login/teacher`):** Log in as Teacher -> Open **Attendance & QR** -> Generate a live attendance QR code (copy its code, e.g., `ATT-JAVA-2026`) -> Open **Courses & Materials** or **Assignments** to create an item.
3. **Student Flow (`/login/student`):** Log in as Student -> Open **Attendance & QR** -> Click **Scan / Enter QR Code** -> Test a valid code (`ATT-JAVA-2026`), an expired code (`ATT-OLD-101`), an invalid code (`INVALID-999`), and a course info QR (`CRS-JAVA-INFO`) -> Open Classroom to download study materials.
4. **RBAC Security Check:** While logged in as Student, attempt to navigate to `/admin` in the address bar -> show the **403 Role-Based Access Restricted** screen.
5. **Admin Flow (`/login/admin`):** Log in as Admin -> Show Student/Teacher CRUD, Enrollment Revenue, Platform Attendance Monitor, QR Management, and CSV Report export.
