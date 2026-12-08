import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import { DEMO_COURSES } from '../data/demoCourses';
import {
  STORAGE_KEYS,
  getStoredData,
  setStoredData
} from '../utils/storage';

import { sound } from '../utils/sound';

const CourseContext = createContext();

function buildDefaultMaterials(course) {
  if (Array.isArray(course.materials) && course.materials.length > 0) {
    return course.materials;
  }
  return [
    {
      id: `${course.id}-mat-1`,
      title: `${course.title} — Complete Lecture Notes & Syllabus`,
      type: 'PDF / Study Guide',
      size: '1.8 MB',
      uploadedAt: '2026-09-10',
      summary: `Comprehensive module-by-module summary, key concepts, and code walkthroughs for ${course.title}.`
    },
    {
      id: `${course.id}-mat-2`,
      title: `${course.category} Quick Reference Cheat Sheet`,
      type: 'Cheat Sheet',
      size: '640 KB',
      uploadedAt: '2026-09-18',
      summary: `Syntax reference, patterns, and viva preparation questions for ${course.title}.`
    }
  ];
}

export function CourseProvider({ children }) {
  // Courses with robust module preservation, custom course retention & study materials
  const [courses, setCourses] = useState(() => {
    const raw = getStoredData(STORAGE_KEYS.COURSES, DEMO_COURSES);
    const rawList = Array.isArray(raw) && raw.length > 0 ? raw : DEMO_COURSES;
    const rawMap = new Map(rawList.map((c) => [c.id, c]));
    const demoIds = new Set(DEMO_COURSES.map((d) => d.id));

    const mergedDemos = DEMO_COURSES.map((demo) => {
      const stored = rawMap.get(demo.id) || {};
      const modules =
        Array.isArray(stored.modules) && stored.modules.length > 0
          ? stored.modules
          : demo.modules;

      const merged = {
        ...demo,
        ...stored,
        modules,
        price: stored.price ?? demo.price ?? 49.99,
        originalPrice: stored.originalPrice ?? demo.originalPrice ?? 89.99
      };
      return {
        ...merged,
        materials: buildDefaultMaterials(merged)
      };
    });

    // Preserve any courses newly created by Admin or Teachers
    const customCourses = rawList
      .filter((c) => c && c.id && !demoIds.has(c.id))
      .map((c) => ({
        ...c,
        materials: buildDefaultMaterials(c)
      }));

    return [...mergedDemos, ...customCourses];
  });

  // Enrolled courses
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(() =>
    getStoredData(STORAGE_KEYS.ENROLLED, [
      'java-programming',
      'react-development'
    ])
  );

  // Bookmarks
  const [bookmarks, setBookmarks] = useState(() =>
    getStoredData(STORAGE_KEYS.BOOKMARKS, [
      'react-l7',
      'java-l10'
    ])
  );

  // Watch later
  const [watchLater, setWatchLater] = useState(() =>
    getStoredData(STORAGE_KEYS.WATCH_LATER, [
      'dsa-l6',
      'db-l4'
    ])
  );

  useEffect(() => {
    setStoredData(STORAGE_KEYS.COURSES, courses);
  }, [courses]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.ENROLLED, enrolledCourseIds);
  }, [enrolledCourseIds]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.BOOKMARKS, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.WATCH_LATER, watchLater);
  }, [watchLater]);

  const findCourse = (courseId) => {
    if (!courseId) return null;
    const cleanId = String(courseId).trim().toLowerCase();
    return (
      courses.find(
        (c) => c.id.toLowerCase() === cleanId || (c.slug && c.slug.toLowerCase() === cleanId)
      ) ||
      DEMO_COURSES.find(
        (c) => c.id.toLowerCase() === cleanId || (c.slug && c.slug.toLowerCase() === cleanId)
      ) ||
      null
    );
  };

  const isEnrolled = (courseId) => {
    const course = findCourse(courseId);
    const targetId = course ? course.id : courseId;
    return enrolledCourseIds.includes(targetId);
  };

  const enrollCourse = (courseId) => {
    const course = findCourse(courseId);
    const targetId = course ? course.id : courseId;
    if (!enrolledCourseIds.includes(targetId)) {
      setEnrolledCourseIds((prev) => [...prev, targetId]);
      sound.playFanfare();
      return true;
    }
    return false;
  };

  const unenrollCourse = (courseId) => {
    setEnrolledCourseIds((prev) => prev.filter((id) => id !== courseId));
  };

  // CRUD operations for Admin & Teacher portals
  const createCourse = (courseInput) => {
    const slug =
      courseInput.slug ||
      courseInput.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Math.floor(100 + Math.random() * 900);

    const newCourse = {
      id: slug,
      slug,
      title: courseInput.title,
      category: courseInput.category || 'Computer Science',
      level: courseInput.level || 'Intermediate',
      instructor: courseInput.instructor || {
        name: 'Dr. Arvind Sharma',
        role: 'Lead Instructor',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        rating: 4.9,
        students: 120,
        bio: 'LearnSphere Faculty Instructor'
      },
      rating: 4.9,
      reviewsCount: 18,
      studentsCount: 1,
      duration: courseInput.duration || '6.5 hours',
      totalLessons: 1,
      thumbnail:
        courseInput.thumbnail ||
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
      badge: courseInput.badge || 'New',
      price: Number(courseInput.price ?? 49.99),
      originalPrice: Number(courseInput.originalPrice ?? 89.99),
      status: courseInput.status || 'Published',
      description: courseInput.description || 'Comprehensive modern curriculum with interactive labs and video lessons.',
      overview: courseInput.overview || [
        'Hands-on video lectures and guided examples',
        'Downloadable reference materials and cheat sheets',
        'Assessments, assignments, and verifiable certificate'
      ],
      modules: courseInput.modules || [
        {
          id: `${slug}-mod-1`,
          title: 'Module 1: Core Foundations',
          lessons: [
            {
              id: `${slug}-l1`,
              title: '1. Course Orientation & Architecture',
              videoId: courseInput.videoId || 'BGTx91t8q50',
              duration: '15:00',
              description: 'Introduction to core concepts and development setup.',
              completed: false
            }
          ]
        }
      ],
      materials: buildDefaultMaterials({ id: slug, title: courseInput.title, category: courseInput.category || 'Tech' })
    };

    setCourses((prev) => [newCourse, ...prev]);
    sound.playSuccess();
    return newCourse;
  };

  const updateCourse = (courseId, updates) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, ...updates } : c))
    );
    sound.playClick();
  };

  const deleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    setEnrolledCourseIds((prev) => prev.filter((id) => id !== courseId));
    sound.playClick();
  };

  const addLessonToCourse = (courseId, lessonInput) => {
    const newLesson = {
      id: `${courseId}-l-${Date.now()}`,
      title: lessonInput.title,
      videoId: lessonInput.videoId || 'BGTx91t8q50',
      duration: lessonInput.duration || '16:00',
      description: lessonInput.description || 'Interactive video lesson.',
      completed: false
    };

    setCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) return course;
        const modules = Array.isArray(course.modules) && course.modules.length > 0
          ? course.modules
          : [{ id: `${courseId}-mod-1`, title: 'Module 1: Curriculum', lessons: [] }];

        const targetModIdx = lessonInput.moduleIndex ?? modules.length - 1;
        const updatedModules = modules.map((m, idx) =>
          idx === targetModIdx
            ? { ...m, lessons: [...(m.lessons || []), newLesson] }
            : m
        );
        const totalLessons = updatedModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
        return { ...course, modules: updatedModules, totalLessons };
      })
    );
    sound.playSuccess();
    return newLesson;
  };

  const addMaterialToCourse = (courseId, materialInput) => {
    const newMat = {
      id: `${courseId}-mat-${Date.now()}`,
      title: materialInput.title,
      type: materialInput.type || 'PDF Notes',
      size: materialInput.size || '1.2 MB',
      uploadedAt: new Date().toISOString().split('T')[0],
      summary: materialInput.summary || 'Downloadable lecture notes and study reference.'
    };

    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, materials: [newMat, ...(c.materials || [])] }
          : c
      )
    );
    sound.playSuccess();
    return newMat;
  };

  const deleteMaterialFromCourse = (courseId, materialId) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, materials: (c.materials || []).filter((m) => m.id !== materialId) }
          : c
      )
    );
  };

  const toggleBookmark = (lessonId) => {
    setBookmarks((prev) => {
      const exists = prev.includes(lessonId);
      sound.playClick();
      return exists ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
    });
  };

  const isBookmarked = (lessonId) => bookmarks.includes(lessonId);

  const toggleWatchLater = (lessonId) => {
    setWatchLater((prev) => {
      const exists = prev.includes(lessonId);
      sound.playClick();
      return exists ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
    });
  };

  const isWatchLater = (lessonId) => watchLater.includes(lessonId);

  const markLessonComplete = (courseId, lessonId, completed = true) => {
    let newlyFinishedCourse = false;
    const targetCourse = findCourse(courseId);
    const targetId = targetCourse ? targetCourse.id : courseId;

    setCourses((prevCourses) =>
      prevCourses.map((course) => {
        if (course.id !== targetId) return course;

        const modules = Array.isArray(course.modules) ? course.modules : [];
        const updatedModules = modules.map((module) => {
          const lessons = Array.isArray(module?.lessons) ? module.lessons : [];
          return {
            ...module,
            lessons: lessons.map((lesson) =>
              lesson.id === lessonId ? { ...lesson, completed } : lesson
            )
          };
        });

        const allLessons = updatedModules.flatMap((m) => m.lessons || []);
        const total = allLessons.length;
        const doneCount = allLessons.filter((l) => l.completed).length;
        newlyFinishedCourse = total > 0 && doneCount === total;

        return { ...course, modules: updatedModules };
      })
    );

    if (completed) sound.playClick();
    return { newlyFinishedCourse };
  };

  const getCourseStats = (courseId) => {
    const course = findCourse(courseId);
    if (!course) {
      return { totalLessons: 0, completedLessons: 0, progress: 0, isCompleted: false };
    }

    let totalLessons = 0;
    let completedLessons = 0;
    const modules = Array.isArray(course.modules) ? course.modules : [];

    modules.forEach((module) => {
      const lessons = Array.isArray(module?.lessons) ? module.lessons : [];
      lessons.forEach((lesson) => {
        totalLessons++;
        if (lesson?.completed) completedLessons++;
      });
    });

    const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return {
      totalLessons,
      completedLessons,
      progress,
      isCompleted: totalLessons > 0 && completedLessons === totalLessons
    };
  };

  const getNextLesson = (courseId, currentLessonId) => {
    const course = findCourse(courseId);
    if (!course) return null;
    const allLessons = (course.modules || []).flatMap((m) => m?.lessons || []);
    const idx = allLessons.findIndex((l) => l.id === currentLessonId);
    return idx >= 0 && idx < allLessons.length - 1 ? allLessons[idx + 1] : null;
  };

  const getPrevLesson = (courseId, currentLessonId) => {
    const course = findCourse(courseId);
    if (!course) return null;
    const allLessons = (course.modules || []).flatMap((m) => m?.lessons || []);
    const idx = allLessons.findIndex((l) => l.id === currentLessonId);
    return idx > 0 ? allLessons[idx - 1] : null;
  };

  const enrolledCourses = courses
    .filter((course) => enrolledCourseIds.includes(course.id))
    .map((course) => ({
      ...course,
      stats: getCourseStats(course.id)
    }));

  return (
    <CourseContext.Provider
      value={{
        courses,
        enrolledCourseIds,
        enrolledCourses,
        findCourse,
        isEnrolled,
        enrollCourse,
        unenrollCourse,
        createCourse,
        updateCourse,
        deleteCourse,
        addLessonToCourse,
        addMaterialToCourse,
        deleteMaterialFromCourse,
        markLessonComplete,
        getCourseStats,
        getNextLesson,
        getPrevLesson,
        bookmarks,
        toggleBookmark,
        isBookmarked,
        watchLater,
        toggleWatchLater,
        isWatchLater
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}

export function useCourses() {
  const context = useContext(CourseContext);
  if (!context) {
    throw new Error('useCourses must be used within a CourseProvider');
  }
  return context;
}
