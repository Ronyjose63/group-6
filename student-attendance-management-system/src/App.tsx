/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LogOut,
  CalendarDays,
  Users,
  TrendingUp,
  ClipboardCheck,
  RefreshCw,
  User,
} from 'lucide-react';

import { Student, Class, AttendanceRecord, Teacher, ActiveTab } from './types';
import { INITIAL_CLASSES, INITIAL_STUDENTS, generateInitialAttendance } from './data/initialData';
import Login from './components/Login';
import StudentManagement from './components/StudentManagement';
import AttendanceModule from './components/AttendanceModule';
import AttendanceReport from './components/AttendanceReport';

export default function App() {
  const [currentUser, setCurrentUser] = useState<Teacher | null>(null);
  const [classes, setClasses] = useState<Class[]>(INITIAL_CLASSES);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('attendance');

  // Load user session and data on mount
  useEffect(() => {
    // 1. Session load
    const storedUser = sessionStorage.getItem('attendance_teacher');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse teacher session', e);
      }
    }

    // 2. Load classes (static/seeded)
    const storedClasses = localStorage.getItem('attendance_classes');
    if (storedClasses) {
      try {
        setClasses(JSON.parse(storedClasses));
      } catch (e) {
        setClasses(INITIAL_CLASSES);
      }
    } else {
      localStorage.setItem('attendance_classes', JSON.stringify(INITIAL_CLASSES));
    }

    // 3. Load students
    const storedStudents = localStorage.getItem('attendance_students');
    if (storedStudents) {
      try {
        setStudents(JSON.parse(storedStudents));
      } catch (e) {
        setStudents(INITIAL_STUDENTS);
      }
    } else {
      setStudents(INITIAL_STUDENTS);
      localStorage.setItem('attendance_students', JSON.stringify(INITIAL_STUDENTS));
    }

    // 4. Load attendance
    const storedAttendance = localStorage.getItem('attendance_records');
    if (storedAttendance) {
      try {
        setAttendanceRecords(JSON.parse(storedAttendance));
      } catch (e) {
        const initial = generateInitialAttendance();
        setAttendanceRecords(initial);
      }
    } else {
      const initial = generateInitialAttendance();
      setAttendanceRecords(initial);
      localStorage.setItem('attendance_records', JSON.stringify(initial));
    }
  }, []);

  // Login handler
  const handleLogin = (teacher: Teacher) => {
    setCurrentUser(teacher);
    sessionStorage.setItem('attendance_teacher', JSON.stringify(teacher));
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('attendance_teacher');
  };

  // Reset to default sample seed data
  const handleResetToDefaults = () => {
    if (
      confirm(
        'Are you sure you want to restore the default sandbox dataset? This will replace all your current edits, students, and attendance sheets with the pre-seeded curriculum.'
      )
    ) {
      localStorage.removeItem('attendance_students');
      localStorage.removeItem('attendance_records');
      localStorage.removeItem('attendance_classes');
      
      setStudents(INITIAL_STUDENTS);
      const initialAtt = generateInitialAttendance();
      setAttendanceRecords(initialAtt);
      setClasses(INITIAL_CLASSES);
      
      localStorage.setItem('attendance_students', JSON.stringify(INITIAL_STUDENTS));
      localStorage.setItem('attendance_records', JSON.stringify(initialAtt));
      localStorage.setItem('attendance_classes', JSON.stringify(INITIAL_CLASSES));
      
      setActiveTab('attendance');
    }
  };

  // STUDENT OPERATIONS
  const handleAddStudent = (newStudentData: Omit<Student, 'id' | 'createdAt'>) => {
    const newStudent: Student = {
      ...newStudentData,
      id: `student_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newStudent, ...students];
    setStudents(updated);
    localStorage.setItem('attendance_students', JSON.stringify(updated));
  };

  const handleEditStudent = (updatedStudent: Student) => {
    const updated = students.map((s) => (s.id === updatedStudent.id ? updatedStudent : s));
    setStudents(updated);
    localStorage.setItem('attendance_students', JSON.stringify(updated));
  };

  const handleDeleteStudent = (id: string) => {
    // 1. Filter out student
    const updatedStudents = students.filter((s) => s.id !== id);
    setStudents(updatedStudents);
    localStorage.setItem('attendance_students', JSON.stringify(updatedStudents));

    // 2. Clear out their past attendance records to keep database clean
    const updatedAttendance = attendanceRecords.filter((r) => r.studentId !== id);
    setAttendanceRecords(updatedAttendance);
    localStorage.setItem('attendance_records', JSON.stringify(updatedAttendance));
  };

  // ATTENDANCE OPERATIONS
  const handleSaveAttendance = (
    newRecords: Omit<AttendanceRecord, 'id' | 'markedAt'>[]
  ) => {
    // Map temporary status payloads into actual persistent documents
    const timestamp = new Date().toISOString();
    
    // Copy current state
    let updatedRecords = [...attendanceRecords];

    newRecords.forEach((newRec) => {
      const recordId = `${newRec.classId}_${newRec.date}_${newRec.studentId}`;
      const existingIndex = updatedRecords.findIndex((r) => r.id === recordId);

      const recordDoc: AttendanceRecord = {
        id: recordId,
        studentId: newRec.studentId,
        classId: newRec.classId,
        date: newRec.date,
        status: newRec.status,
        markedAt: timestamp,
        remarks: newRec.remarks,
      };

      if (existingIndex > -1) {
        // Edit existing
        updatedRecords[existingIndex] = recordDoc;
      } else {
        // Append new
        updatedRecords.push(recordDoc);
      }
    });

    setAttendanceRecords(updatedRecords);
    localStorage.setItem('attendance_records', JSON.stringify(updatedRecords));
  };

  if (!currentUser) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text flex flex-col font-sans antialiased">
      {/* Top Professional Banner */}
      <header className="bg-white border-b border-natural-border sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo Group */}
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-natural-primary rounded-lg flex items-center justify-center shadow-xs">
                <ClipboardCheck className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-serif italic text-natural-primary tracking-tight font-bold">ClassPoint Portal</h1>
                <p className="text-[10px] text-natural-secondary uppercase tracking-wider font-semibold">Attendance System</p>
              </div>
            </div>

            {/* Profile & Controls */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 border-r border-natural-sep pr-4">
                <div className="h-8 w-8 rounded-full bg-[#d9d4c1] flex items-center justify-center text-xs text-natural-primary font-bold border border-natural-border">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-natural-dark">{currentUser.name}</div>
                  <div className="text-[10px] text-natural-secondary">{currentUser.role}</div>
                </div>
              </div>

              {/* Reset defaults */}
              <button
                type="button"
                id="btn-reset-data"
                onClick={handleResetToDefaults}
                className="p-1.5 hover:bg-natural-row-hover rounded-lg text-natural-secondary hover:text-natural-primary transition-all"
                title="Reset Database to Default Seed Data"
              >
                <RefreshCw className="h-4.5 w-4.5" />
              </button>

              {/* Logout */}
              <button
                type="button"
                id="btn-logout"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-natural-border hover:bg-natural-row-hover text-natural-secondary hover:text-natural-primary rounded-lg text-xs font-semibold transition-all"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        
        {/* Module Nav Toggles */}
        <nav className="flex border-b border-natural-border gap-8">
          <button
            type="button"
            id="nav-tab-attendance"
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-2 pb-4 text-sm font-semibold relative transition-colors ${
              activeTab === 'attendance'
                ? 'text-natural-primary'
                : 'text-natural-secondary hover:text-natural-primary'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Mark Attendance
            {activeTab === 'attendance' && (
              <motion.div
                layoutId="active-nav-border"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-natural-primary"
              />
            )}
          </button>

          <button
            type="button"
            id="nav-tab-students"
            onClick={() => setActiveTab('students')}
            className={`flex items-center gap-2 pb-4 text-sm font-semibold relative transition-colors ${
              activeTab === 'students'
                ? 'text-natural-primary'
                : 'text-natural-secondary hover:text-natural-primary'
            }`}
          >
            <Users className="h-4 w-4" />
            Manage Students
            {activeTab === 'students' && (
              <motion.div
                layoutId="active-nav-border"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-natural-primary"
              />
            )}
          </button>

          <button
            type="button"
            id="nav-tab-reports"
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 pb-4 text-sm font-semibold relative transition-colors ${
              activeTab === 'reports'
                ? 'text-natural-primary'
                : 'text-natural-secondary hover:text-natural-primary'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Reports & Statistics
            {activeTab === 'reports' && (
              <motion.div
                layoutId="active-nav-border"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-natural-primary"
              />
            )}
          </button>
        </nav>

        {/* Dynamic Panel Renders */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: 'easeInOut' }}
            >
              {activeTab === 'attendance' && (
                <AttendanceModule
                  students={students}
                  classes={classes}
                  attendanceRecords={attendanceRecords}
                  onSaveAttendance={handleSaveAttendance}
                />
              )}

              {activeTab === 'students' && (
                <StudentManagement
                  students={students}
                  classes={classes}
                  onAddStudent={handleAddStudent}
                  onEditStudent={handleEditStudent}
                  onDeleteStudent={handleDeleteStudent}
                />
              )}

              {activeTab === 'reports' && (
                <AttendanceReport
                  students={students}
                  classes={classes}
                  attendanceRecords={attendanceRecords}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Subtle margin-less elegant footer */}
      <footer className="bg-white border-t border-natural-border py-6 mt-12 text-center text-xs text-natural-secondary">
        <p className="font-serif italic font-bold text-natural-primary">ClassPoint Portal</p>
        <p className="mt-1 text-[10px] text-natural-muted font-mono uppercase tracking-widest">
          Interactive Evaluation Workspace • Sandbox Persistence Engaged
        </p>
      </footer>
    </div>
  );
}
