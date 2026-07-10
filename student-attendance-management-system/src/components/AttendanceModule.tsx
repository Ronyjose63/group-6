/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, CheckCircle2, AlertCircle, Clock, Save, CheckSquare, XSquare, MessageSquare } from 'lucide-react';
import { Student, Class, AttendanceRecord, AttendanceStatus } from '../types';

interface AttendanceModuleProps {
  students: Student[];
  classes: Class[];
  attendanceRecords: AttendanceRecord[];
  onSaveAttendance: (records: Omit<AttendanceRecord, 'id' | 'markedAt'>[]) => void;
}

export default function AttendanceModule({
  students,
  classes,
  attendanceRecords,
  onSaveAttendance,
}: AttendanceModuleProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const date = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${date}`;
  });

  // Local state for temporary attendance entries
  const [localAttendance, setLocalAttendance] = useState<{
    [studentId: string]: { status: AttendanceStatus; remarks: string };
  }>({});

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Filter students by selected class
  const classStudents = students.filter((s) => s.classId === selectedClassId);

  // Load existing attendance records for the selected class + date
  useEffect(() => {
    const existing = attendanceRecords.filter(
      (r) => r.classId === selectedClassId && r.date === selectedDate
    );

    const initialMap: typeof localAttendance = {};
    classStudents.forEach((student) => {
      const record = existing.find((r) => r.studentId === student.id);
      initialMap[student.id] = {
        status: record ? record.status : 'Present', // default to Present
        remarks: record?.remarks || '',
      };
    });

    setLocalAttendance(initialMap);
    setSaveSuccess(false);
  }, [selectedClassId, selectedDate, students, attendanceRecords]);

  // Update a single student's status
  const updateStatus = (studentId: string, status: AttendanceStatus) => {
    setLocalAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
    setSaveSuccess(false);
  };

  // Update a single student's remark
  const updateRemark = (studentId: string, remarks: string) => {
    setLocalAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks,
      },
    }));
    setSaveSuccess(false);
  };

  // Quick action: Mark all
  const markAll = (status: AttendanceStatus) => {
    const updatedMap = { ...localAttendance };
    classStudents.forEach((s) => {
      if (updatedMap[s.id]) {
        updatedMap[s.id].status = status;
      } else {
        updatedMap[s.id] = { status, remarks: '' };
      }
    });
    setLocalAttendance(updatedMap);
    setSaveSuccess(false);
  };

  // Handle save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) return;

    const recordsToSave = classStudents.map((student) => {
      const entry = localAttendance[student.id] || { status: 'Present', remarks: '' };
      return {
        studentId: student.id,
        classId: selectedClassId,
        date: selectedDate,
        status: entry.status,
        remarks: entry.remarks.trim() || undefined,
      };
    });

    onSaveAttendance(recordsToSave);
    setSaveSuccess(true);
    
    // Auto clear success indicator after 3s
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  // Calculate totals for quick-stats
  const totalCount = classStudents.length;
  const presentCount = classStudents.filter((s) => localAttendance[s.id]?.status === 'Present').length;
  const absentCount = classStudents.filter((s) => localAttendance[s.id]?.status === 'Absent').length;
  const lateCount = classStudents.filter((s) => localAttendance[s.id]?.status === 'Late').length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Selector controls */}
      <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex flex-col sm:flex-row gap-4 items-end">
        <div className="w-full sm:w-1/2">
          <label htmlFor="select-class-attendance" className="block text-sm font-semibold text-natural-text mb-1.5">
            Select Class
          </label>
          <select
            id="select-class-attendance"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full border border-natural-border rounded-lg py-2 px-3 text-sm text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-natural-light-card"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.grade})
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-1/2">
          <label htmlFor="select-date-attendance" className="block text-sm font-semibold text-natural-text mb-1.5">
            Select Attendance Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-2.5 h-4.5 w-4.5 text-natural-secondary pointer-events-none" />
            <input
              type="date"
              id="select-date-attendance"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 pr-3 py-2 w-full border border-natural-border rounded-lg text-sm text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-natural-light-card"
            />
          </div>
        </div>
      </div>

      {totalCount > 0 ? (
        <>
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-xl border border-natural-border shadow-xs flex flex-col justify-between">
              <span className="text-xs font-bold text-natural-secondary uppercase tracking-wider">Students</span>
              <span className="text-2xl font-bold text-natural-dark mt-2 font-mono">{totalCount}</span>
            </div>
            
            <div className="bg-natural-primary/5 p-4 rounded-xl border border-natural-primary/20 shadow-xs flex flex-col justify-between">
              <span className="text-xs font-bold text-natural-primary uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-natural-primary" /> Present
              </span>
              <span className="text-2xl font-bold text-natural-primary mt-2 font-mono">{presentCount}</span>
            </div>

            <div className="bg-natural-accent/5 p-4 rounded-xl border border-natural-accent/20 shadow-xs flex flex-col justify-between">
              <span className="text-xs font-bold text-natural-accent uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5 text-natural-accent" /> Absent
              </span>
              <span className="text-2xl font-bold text-natural-accent mt-2 font-mono">{absentCount}</span>
            </div>

            <div className="bg-[#faf9f4] p-4 rounded-xl border border-[#d9d4c1] shadow-xs flex flex-col justify-between">
              <span className="text-xs font-bold text-[#6b6241] uppercase tracking-wider flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#8a897c]" /> Late
              </span>
              <span className="text-2xl font-bold text-[#6b6241] mt-2 font-mono">{lateCount}</span>
            </div>

            <div className="bg-natural-primary p-4 rounded-xl shadow-xs flex flex-col justify-between col-span-2 lg:col-span-1">
              <span className="text-xs font-bold text-[#d9d4c1] uppercase tracking-wider">Attendance %</span>
              <span className="text-2xl font-bold text-white mt-2 font-mono">{percentage}%</span>
            </div>
          </div>

          {/* Quick Actions & Attendance Sheet */}
          <form onSubmit={handleSave} className="space-y-4" id="attendance-form">
            <div className="bg-white rounded-2xl border border-natural-border shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-natural-sep bg-natural-light-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-base font-serif font-bold text-natural-dark">Attendance Sheet</span>
                
                {/* Bulk Actions */}
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    id="btn-mark-all-present"
                    onClick={() => markAll('Present')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-natural-border hover:border-natural-primary bg-white hover:bg-natural-row-hover text-xs font-semibold text-natural-text rounded-lg transition-colors cursor-pointer"
                  >
                    <CheckSquare className="h-3.5 w-3.5 text-natural-primary" />
                    All Present
                  </button>
                  <button
                    type="button"
                    id="btn-mark-all-absent"
                    onClick={() => markAll('Absent')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-natural-border hover:border-natural-primary bg-white hover:bg-natural-row-hover text-xs font-semibold text-natural-text rounded-lg transition-colors cursor-pointer"
                  >
                    <XSquare className="h-3.5 w-3.5 text-natural-accent" />
                    All Absent
                  </button>
                </div>
              </div>

              {/* Student Row List */}
              <div className="divide-y divide-natural-sep">
                {classStudents.map((student) => {
                  const entry = localAttendance[student.id] || { status: 'Present', remarks: '' };

                  return (
                    <div
                      key={student.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-natural-row-hover transition-colors"
                    >
                      {/* Student Identity */}
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-[#d9d4c1] flex items-center justify-center text-natural-primary font-serif font-bold text-sm border border-natural-border/40">
                          {student.name
                            .split(' ')
                            .map((chunk) => chunk[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                        <div>
                          <h4 className="text-sm font-serif font-bold text-natural-dark">{student.name}</h4>
                          <span className="text-xs text-natural-secondary font-mono">Roll: {student.rollNumber}</span>
                        </div>
                      </div>

                      {/* Control Operations */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
                        {/* Remarks Input */}
                        <div className="relative w-full sm:w-44 shrink-0">
                          <MessageSquare className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-natural-secondary pointer-events-none" />
                          <input
                            type="text"
                            placeholder="Add note..."
                            value={entry.remarks}
                            onChange={(e) => updateRemark(student.id, e.target.value)}
                            className="pl-8 pr-2 py-1.5 w-full border border-natural-border hover:border-natural-primary focus:border-natural-primary focus:outline-hidden rounded-lg text-xs text-natural-text bg-natural-light-card"
                          />
                        </div>

                        {/* Status Toggle buttons */}
                        <div className="flex bg-natural-sep p-1 rounded-lg w-full sm:w-auto shrink-0 border border-natural-border/30">
                          <button
                            type="button"
                            id={`btn-present-${student.id}`}
                            onClick={() => updateStatus(student.id, 'Present')}
                            className={`flex-1 sm:flex-initial px-3.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                              entry.status === 'Present'
                                ? 'bg-natural-primary text-white shadow-xs'
                                : 'text-natural-secondary hover:text-natural-primary'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            id={`btn-absent-${student.id}`}
                            onClick={() => updateStatus(student.id, 'Absent')}
                            className={`flex-1 sm:flex-initial px-3.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                              entry.status === 'Absent'
                                ? 'bg-natural-accent text-white shadow-xs'
                                : 'text-natural-secondary hover:text-natural-primary'
                            }`}
                          >
                            Absent
                          </button>
                          <button
                            type="button"
                            id={`btn-late-${student.id}`}
                            onClick={() => updateStatus(student.id, 'Late')}
                            className={`flex-1 sm:flex-initial px-3.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                              entry.status === 'Late'
                                ? 'bg-natural-secondary text-white shadow-xs'
                                : 'text-natural-secondary hover:text-natural-primary'
                            }`}
                          >
                            Late
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions Row */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-natural-secondary italic">
                {saveSuccess ? (
                  <span className="text-natural-primary font-bold flex items-center gap-1">
                    ✓ Attendance saved successfully!
                  </span>
                ) : (
                  <span>* Changes are temporary until saved.</span>
                )}
              </div>

              <button
                type="submit"
                id="btn-save-attendance-submit"
                className="flex items-center gap-2 px-6 py-2.5 bg-natural-primary hover:bg-opacity-95 text-white rounded-lg text-sm font-bold transition-all shadow-xs cursor-pointer"
              >
                <Save className="h-4 w-4" />
                Save Attendance
              </button>
            </div>
          </form>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-natural-border shadow-xs p-12 text-center text-natural-secondary">
          <p className="text-sm font-medium">There are no students registered in this class.</p>
          <p className="text-xs mt-2 text-natural-muted">Please add students to this class in the Student Management tab first.</p>
        </div>
      )}
    </div>
  );
}
