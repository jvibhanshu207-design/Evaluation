import React, { createContext, useContext, useState } from 'react';
import {
  STORAGE_KEYS,
  DEFAULT_USER,
  DEFAULT_TEACHER,
  DEFAULT_ADMIN,
  INITIAL_USERS_DB,
  getStoredData,
  setStoredData
} from '../utils/storage';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredData(STORAGE_KEYS.USER, null));

  const isAuthenticated = !!user;

  const getUsersDb = () => {
    const db = getStoredData(STORAGE_KEYS.USERS_DB, INITIAL_USERS_DB);
    return Array.isArray(db) && db.length > 0 ? db : INITIAL_USERS_DB;
  };

  const persistUser = (nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      setStoredData(STORAGE_KEYS.USER, nextUser);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  };

  const login = (email, password, expectedRole = null) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanEmail || !cleanPass) {
      return { success: false, error: 'Please enter both email and password.' };
    }

    const db = getUsersDb();
    const matched = db.find((u) => (u.email || '').toLowerCase() === cleanEmail);

    if (!matched) {
      return {
        success: false,
        error: 'No account found with that email. Try one of the demo credentials below.'
      };
    }

    const validPassword = matched.password || 'password123';
    if (cleanPass !== validPassword && cleanPass !== 'password123') {
      return {
        success: false,
        error: 'Incorrect password. Please check the demo credentials and try again.'
      };
    }

    if (expectedRole && matched.role !== expectedRole) {
      return {
        success: false,
        error: `This portal is restricted to ${expectedRole.toUpperCase()} accounts. That email belongs to a ${matched.role.toUpperCase()} account.`
      };
    }

    persistUser(matched);
    return { success: true, user: matched };
  };

  const loginAsRole = (role = 'student') => {
    const db = getUsersDb();
    let target = db.find((u) => u.role === role);
    if (!target) {
      if (role === 'admin') target = DEFAULT_ADMIN;
      else if (role === 'teacher') target = DEFAULT_TEACHER;
      else target = DEFAULT_USER;  
    }
    persistUser(target);
    return { success: true, user: target };
  };

  const loginAsDemo = () => loginAsRole('student');

  const signup = ({ name, email, password, branch, semester }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const db = getUsersDb();
    if (cleanEmail && db.some((u) => (u.email || '').toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      ...DEFAULT_USER,
      id: `usr-${Date.now()}`,
      studentId: `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name: (name || '').trim() || 'Student Scholar',
      email: cleanEmail || `student${Date.now()}@learnsphere.edu`,
      password: password || 'student123',
      role: 'student',
      roleTitle: 'Student / Scholar',
      branch: branch || 'Computer Science & Engineering',
      semester: semester || '1st Semester',
      enrolledCourses: ['react-development', 'java-programming'],
      streak: 1,
      totalLearningHours: 0,
      status: 'Active',
      joinedAt: new Date().toISOString().split('T')[0]
    };

    const updatedDb = [...db, newUser];
    setStoredData(STORAGE_KEYS.USERS_DB, updatedDb);
    persistUser(newUser);
    return { success: true, user: newUser };
  };

  const logout = () => {
    persistUser(null);
  };

  const updateProfile = (updatedFields) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updatedFields };
      setStoredData(STORAGE_KEYS.USER, updated);
      const db = getUsersDb();
      setStoredData(
        STORAGE_KEYS.USERS_DB,
        db.map((u) => (u.id === updated.id ? updated : u))
      );
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        loginAsRole,
        loginAsDemo,
        signup,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
