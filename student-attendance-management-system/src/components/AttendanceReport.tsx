/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Calendar, User, TrendingUp, Search, CalendarDays, CheckCircle2, AlertCircle, Clock, GraduationCap } from 'lucide-react';
import { Student, Class, AttendanceRecord } from '../types';

interface AttendanceReportProps {
  students: Student[];
  classes: Class[];
  attendanceRecords: AttendanceRecord[];
}

type ReportSubTab = 'class_overview' | 'by_date' | 'by_student';

export default function AttendanceReport({
  students,
  classes,
  attendanceRecords,
}: AttendanceReportProps) {
  const [activeSubTab, setActiveSubTab] = useState<ReportSubTab>('class_overview');

  // VIEW BY DATE STATE
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    // Default to the most recent date with records, or today
    if (attendanceRecords.length > 0) {
      const dates = attendanceRecords.map((r) => r.date).sort();
      return dates[dates.length - 1];
    }
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });

  // VIEW BY STUDENT STATE
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [studentSearch, setStudentSearch] = useState('');

  // 1. CLASS OVERVIEW COMPUTATIONS
  const classStats = useMemo(() => {
    return classes.map((c) => {
      const classRecords = attendanceRecords.filter((r) => r.classId === c.id);
      const totalStudents = students.filter((s) => s.classId === c.id).length;

      const presentCount = classRecords.filter((r) => r.status === 'Present').length;
      const lateCount = classRecords.filter((r) => r.status === 'Late').length;
      const absentCount = classRecords.filter((r) => r.status === 'Absent').length;
      const totalRecords = classRecords.length;

      // Present & Late are considered "attending" (or we can weigh Late at 100% or 50% - let's treat Present and Late as physically attended)
      const attendCount = presentCount + lateCount;
      const percentage = totalRecords > 0 ? Math.round((attendCount / totalRecords) * 100) : 0;

      return {
        ...c,
        totalStudents,
        presentCount,
        lateCount,
        absentCount,
        totalRecords,
        percentage,
      };
    });
  }, [classes, students, attendanceRecords]);

  // 2. VIEW BY DATE COMPUTATIONS
  const dateRecordsBreakdown = useMemo(() => {
    const records = attendanceRecords.filter(
      (r) => r.classId === selectedClassId && r.date === selectedDate
    );

    const classSts = students.filter((s) => s.classId === selectedClassId);

    const present: { student: Student; record?: AttendanceRecord }[] = [];
    const absent: { student: Student; record?: AttendanceRecord }[] = [];
    const late: { student: Student; record?: AttendanceRecord }[] = [];
    const unmarked: Student[] = [];

    classSts.forEach((student) => {
      const record = records.find((r) => r.studentId === student.id);
      if (!record) {
        unmarked.push(student);
      } else if (record.status === 'Present') {
        present.push({ student, record });
      } else if (record.status === 'Absent') {
        absent.push({ student, record });
      } else if (record.status === 'Late') {
        late.push({ student, record });
      }
    });

    const total = classSts.length;
    const rate = total > 0 ? Math.round(((present.length + late.length) / total) * 100) : 0;

    return {
      present,
      absent,
      late,
      unmarked,
      rate,
      total,
    };
  }, [selectedClassId, selectedDate, students, attendanceRecords]);

  // 3. VIEW BY STUDENT COMPUTATIONS
  const studentStats = useMemo(() => {
    if (!selectedStudentId) return null;

    const student = students.find((s) => s.id === selectedStudentId);
    if (!student) return null;

    const studentClass = classes.find((c) => c.id === student.classId);
    const records = attendanceRecords
      .filter((r) => r.studentId === selectedStudentId)
      .sort((a, b) => b.date.localeCompare(a.date)); // sorted newest first

    const total = records.length;
    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const absent = records.filter((r) => r.status === 'Absent').length;

    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return {
      student,
      studentClass,
      records,
      total,
      present,
      late,
      absent,
      percentage,
    };
  }, [selectedStudentId, students, classes, attendanceRecords]);

  // Filter students matching query for student selector dropdown
  const filteredStudentsForSelection = useMemo(() => {
    if (!studentSearch.trim()) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.rollNumber.toLowerCase().includes(studentSearch.toLowerCase())
    );
  }, [students, studentSearch]);

  return (
    <div className="space-y-6">
      {/* Sub-tab navigation */}
      <div className="flex bg-natural-sep p-1 rounded-lg border border-natural-border/30 w-fit">
        <button
          type="button"
          id="btn-subtab-overview"
          onClick={() => setActiveSubTab('class_overview')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
            activeSubTab === 'class_overview'
              ? 'bg-white text-natural-primary shadow-xs border border-natural-border/30'
              : 'text-natural-secondary hover:text-natural-primary'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Overview
        </button>
        <button
          type="button"
          id="btn-subtab-bydate"
          onClick={() => setActiveSubTab('by_date')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
            activeSubTab === 'by_date'
              ? 'bg-white text-natural-primary shadow-xs border border-natural-border/30'
              : 'text-natural-secondary hover:text-natural-primary'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          View by Date
        </button>
        <button
          type="button"
          id="btn-subtab-bystudent"
          onClick={() => setActiveSubTab('by_student')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
            activeSubTab === 'by_student'
              ? 'bg-white text-natural-primary shadow-xs border border-natural-border/30'
              : 'text-natural-secondary hover:text-natural-primary'
          }`}
        >
          <User className="h-4 w-4" />
          View by Student
        </button>
      </div>

      {/* Sub-tab content */}

      {/* OVERVIEW SUB-TAB */}
      {activeSubTab === 'class_overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {classStats.map((cs) => (
              <div key={cs.id} className="bg-white p-5 rounded-2xl border border-natural-border shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-serif font-bold text-lg text-natural-dark">{cs.name}</h3>
                      <p className="text-xs text-natural-secondary mt-0.5">{cs.grade} • {cs.totalStudents} students</p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-natural-primary/5 text-natural-primary border border-natural-primary/20">
                      <GraduationCap className="h-3.5 w-3.5" /> {cs.roomNumber || 'N/A'}
                    </span>
                  </div>

                  {/* Attendance Progress Meter */}
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-natural-secondary uppercase tracking-wider">Attendance Rate</span>
                      <span className="font-mono font-bold text-natural-primary">{cs.percentage}%</span>
                    </div>
                    <div className="w-full bg-natural-sep h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-natural-primary h-full rounded-full transition-all duration-500"
                        style={{ width: `${cs.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Numerical Breakdown */}
                <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-natural-sep text-center text-xs">
                  <div>
                    <span className="block font-bold text-natural-primary font-mono text-base">{cs.presentCount}</span>
                    <span className="text-natural-secondary text-[10px] uppercase font-bold">Present</span>
                  </div>
                  <div>
                    <span className="block font-bold text-[#6b6241] font-mono text-base">{cs.lateCount}</span>
                    <span className="text-natural-secondary text-[10px] uppercase font-bold">Late</span>
                  </div>
                  <div>
                    <span className="block font-bold text-natural-accent font-mono text-base">{cs.absentCount}</span>
                    <span className="text-natural-secondary text-[10px] uppercase font-bold">Absent</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs">
            <h3 className="text-base font-serif font-bold text-natural-dark">Attendance Interpretation Notes</h3>
            <p className="text-xs text-natural-secondary mt-1.5 leading-relaxed">
              These percentages represent aggregated attendance records over school days logged in the database. 
              Late arrivals are counted positively towards the physical presence percentage, though specific individual trends can be evaluated in the "View by Student" tab.
            </p>
          </div>
        </div>
      )}

      {/* VIEW BY DATE SUB-TAB */}
      {activeSubTab === 'by_date' && (
        <div className="space-y-6">
          {/* Query Bar */}
          <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex flex-col sm:flex-row gap-4 items-end">
            <div className="w-full sm:w-1/2">
              <label htmlFor="report-date-class" className="block text-sm font-semibold text-natural-text mb-1.5">
                Class
              </label>
              <select
                id="report-date-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full border border-natural-border rounded-lg py-2 px-3 text-sm text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-white"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.grade})
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full sm:w-1/2">
              <label htmlFor="report-date-input" className="block text-sm font-semibold text-natural-text mb-1.5">
                Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4.5 w-4.5 text-natural-secondary pointer-events-none" />
                <input
                  type="date"
                  id="report-date-input"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="pl-10 pr-3 py-2 w-full border border-natural-border rounded-lg text-sm text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-white"
                />
              </div>
            </div>
          </div>

          {dateRecordsBreakdown.total > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Daily Stats Summary */}
              <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-natural-border shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-lg text-natural-dark">Day Summary</h3>
                  <p className="text-xs text-natural-secondary mt-0.5">{selectedDate}</p>

                  <div className="mt-8 space-y-4">
                    <div className="flex justify-between items-center text-sm border-b border-natural-sep pb-2">
                      <span className="text-natural-text font-semibold">Total Registered</span>
                      <span className="font-bold text-natural-dark font-mono">{dateRecordsBreakdown.total}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-natural-sep pb-2">
                      <span className="text-natural-text font-semibold flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-natural-primary"></span> Present</span>
                      <span className="font-bold text-natural-primary font-mono">{dateRecordsBreakdown.present.length}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-natural-sep pb-2">
                      <span className="text-natural-text font-semibold flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-natural-secondary"></span> Late</span>
                      <span className="font-bold text-natural-secondary font-mono">{dateRecordsBreakdown.late.length}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-natural-sep pb-2">
                      <span className="text-natural-text font-semibold flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-natural-accent"></span> Absent</span>
                      <span className="font-bold text-natural-accent font-mono">{dateRecordsBreakdown.absent.length}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="font-bold text-natural-secondary uppercase tracking-wider">Attendance Rate</span>
                    <span className="font-mono font-bold text-natural-primary">{dateRecordsBreakdown.rate}%</span>
                  </div>
                  <div className="w-full bg-natural-sep h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-natural-primary h-full rounded-full transition-all duration-500"
                      style={{ width: `${dateRecordsBreakdown.rate}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Status Breakdown Lists */}
              <div className="lg:col-span-2 space-y-4">
                {/* ABSENT LIST FIRST (More critical for teachers to inspect) */}
                <div className="bg-white rounded-2xl border border-natural-border shadow-xs overflow-hidden">
                  <div className="px-5 py-3 bg-natural-accent/10 border-b border-natural-accent/20 text-natural-accent text-sm font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><AlertCircle className="h-4 w-4" /> Absent ({dateRecordsBreakdown.absent.length})</span>
                  </div>
                  <div className="divide-y divide-natural-sep">
                    {dateRecordsBreakdown.absent.length > 0 ? (
                      dateRecordsBreakdown.absent.map(({ student, record }) => (
                        <div key={student.id} className="p-4 flex justify-between items-center text-sm hover:bg-natural-row-hover transition-colors">
                          <div>
                            <span className="font-serif font-bold text-natural-dark">{student.name}</span>
                            <span className="text-xs text-natural-secondary font-mono ml-2">Roll: {student.rollNumber}</span>
                          </div>
                          {record?.remarks && (
                            <span className="text-xs text-natural-secondary bg-natural-sep px-2.5 py-1 rounded-md max-w-[200px] truncate" title={record.remarks}>
                              Reason: {record.remarks}
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-natural-muted italic">No students absent on this day.</div>
                    )}
                  </div>
                </div>

                {/* LATE LIST */}
                <div className="bg-white rounded-2xl border border-natural-border shadow-xs overflow-hidden">
                  <div className="px-5 py-3 bg-[#faf9f4] border-b border-[#d9d4c1]/40 text-[#6b6241] text-sm font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Late ({dateRecordsBreakdown.late.length})</span>
                  </div>
                  <div className="divide-y divide-natural-sep">
                    {dateRecordsBreakdown.late.length > 0 ? (
                      dateRecordsBreakdown.late.map(({ student, record }) => (
                        <div key={student.id} className="p-4 flex justify-between items-center text-sm hover:bg-natural-row-hover transition-colors">
                          <div>
                            <span className="font-serif font-bold text-natural-dark">{student.name}</span>
                            <span className="text-xs text-natural-secondary font-mono ml-2">Roll: {student.rollNumber}</span>
                          </div>
                          {record?.remarks && (
                            <span className="text-xs text-natural-secondary bg-natural-sep px-2.5 py-1 rounded-md max-w-[200px] truncate" title={record.remarks}>
                              Note: {record.remarks}
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-natural-muted italic">No late entries on this day.</div>
                    )}
                  </div>
                </div>

                {/* PRESENT LIST */}
                <div className="bg-white rounded-2xl border border-natural-border shadow-xs overflow-hidden">
                  <div className="px-5 py-3 bg-natural-primary/10 border-b border-natural-primary/20 text-natural-primary text-sm font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> Present ({dateRecordsBreakdown.present.length})</span>
                  </div>
                  <div className="divide-y divide-natural-sep max-h-[250px] overflow-y-auto">
                    {dateRecordsBreakdown.present.length > 0 ? (
                      dateRecordsBreakdown.present.map(({ student }) => (
                        <div key={student.id} className="p-4 text-sm hover:bg-natural-row-hover transition-colors">
                          <span className="font-serif font-bold text-natural-dark">{student.name}</span>
                          <span className="text-xs text-natural-secondary font-mono ml-2">Roll: {student.rollNumber}</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-natural-muted italic">No students present.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-natural-border shadow-xs p-12 text-center text-natural-secondary">
              <p className="text-sm font-medium">No attendance records found for this date & class.</p>
              <p className="text-xs mt-2 text-natural-muted">Please go to the Attendance tab to mark attendance for this date.</p>
            </div>
          )}
        </div>
      )}

      {/* VIEW BY STUDENT SUB-TAB */}
      {activeSubTab === 'by_student' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left side selector & search */}
            <div className="md:col-span-1 bg-white p-5 rounded-2xl border border-natural-border shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-natural-dark uppercase tracking-wider font-serif">Select Student</h3>
              
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-natural-secondary" />
                <input
                  type="text"
                  placeholder="Filter student names..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="pl-8.5 pr-3 py-1.5 w-full border border-natural-border rounded-lg text-xs placeholder-natural-secondary/60 focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-white text-natural-dark"
                />
              </div>

              <div className="max-h-[380px] overflow-y-auto divide-y divide-natural-sep border border-natural-border rounded-xl">
                {filteredStudentsForSelection.length > 0 ? (
                  filteredStudentsForSelection.map((s) => {
                    const studentClass = classes.find((c) => c.id === s.classId);
                    return (
                      <button
                        type="button"
                        key={s.id}
                        id={`select-student-row-${s.id}`}
                        onClick={() => setSelectedStudentId(s.id)}
                        className={`w-full p-3.5 text-left transition-colors flex justify-between items-center text-xs cursor-pointer ${
                          selectedStudentId === s.id
                            ? 'bg-natural-primary text-white font-bold'
                            : 'hover:bg-natural-row-hover text-natural-text'
                        }`}
                      >
                        <div>
                          <div className={selectedStudentId === s.id ? 'font-serif text-sm' : 'font-serif font-bold text-sm'}>{s.name}</div>
                          <div className={`text-[10px] font-mono mt-0.5 ${selectedStudentId === s.id ? 'text-[#e5e4da]' : 'text-natural-secondary'}`}>
                            Roll: {s.rollNumber}
                          </div>
                        </div>
                        {studentClass && (
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${selectedStudentId === s.id ? 'bg-[#484833] text-[#f8f7f2]' : 'bg-natural-sep text-natural-secondary'}`}>
                            {studentClass.name}
                          </span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-natural-muted italic">No matches found.</div>
                )}
              </div>
            </div>

            {/* Right side detailed log */}
            <div className="md:col-span-2">
              {studentStats ? (
                <div className="space-y-6">
                  {/* Student profile stats card */}
                  <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif font-bold text-xl text-natural-dark">{studentStats.student.name}</h3>
                      <p className="text-xs text-natural-secondary mt-1 font-mono">
                        Roll Number: {studentStats.student.rollNumber} • Class: {studentStats.studentClass?.name || 'N/A'} ({studentStats.studentClass?.grade || 'N/A'})
                      </p>
                      <div className="flex gap-4 text-xs text-natural-secondary mt-2">
                        {studentStats.student.email && <span>Email: {studentStats.student.email}</span>}
                        {studentStats.student.phone && <span>Phone: {studentStats.student.phone}</span>}
                      </div>
                    </div>

                    <div className="bg-natural-primary px-5 py-3 rounded-xl shadow-xs text-center shrink-0">
                      <span className="text-[10px] font-bold text-[#d9d4c1] uppercase tracking-wider block">Attendance Rate</span>
                      <span className="text-2xl font-bold text-white font-mono">{studentStats.percentage}%</span>
                    </div>
                  </div>

                  {/* Summary counts */}
                  <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-natural-border text-center shadow-xs">
                      <span className="text-[10px] font-bold text-natural-secondary uppercase tracking-wider">School Days</span>
                      <span className="block text-lg font-bold text-natural-dark font-mono mt-1">{studentStats.total}</span>
                    </div>
                    <div className="bg-natural-primary/5 p-4 rounded-xl border border-natural-primary/20 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-natural-primary uppercase tracking-wider">Present</span>
                      <span className="block text-lg font-bold text-natural-primary font-mono mt-1">{studentStats.present}</span>
                    </div>
                    <div className="bg-[#faf9f4] p-4 rounded-xl border border-[#d9d4c1] text-center shadow-xs">
                      <span className="text-[10px] font-bold text-[#6b6241] uppercase tracking-wider">Late</span>
                      <span className="block text-lg font-bold text-[#6b6241] font-mono mt-1">{studentStats.late}</span>
                    </div>
                    <div className="bg-natural-accent/5 p-4 rounded-xl border border-natural-accent/20 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-natural-accent uppercase tracking-wider">Absent</span>
                      <span className="block text-lg font-bold text-natural-accent font-mono mt-1">{studentStats.absent}</span>
                    </div>
                  </div>

                  {/* Log list */}
                  <div className="bg-white rounded-2xl border border-natural-border shadow-xs overflow-hidden">
                    <div className="px-5 py-4 bg-natural-light-card border-b border-natural-sep text-xs font-bold text-natural-secondary uppercase tracking-widest">
                      Individual Attendance History Log
                    </div>
                    <div className="divide-y divide-natural-sep max-h-[300px] overflow-y-auto">
                      {studentStats.records.length > 0 ? (
                        studentStats.records.map((r) => (
                          <div key={r.id} className="p-4 flex justify-between items-center text-sm hover:bg-natural-row-hover transition-colors">
                            <div className="flex items-center gap-3">
                              {r.status === 'Present' && <CheckCircle2 className="h-4 w-4 text-natural-primary" />}
                              {r.status === 'Absent' && <AlertCircle className="h-4 w-4 text-natural-accent" />}
                              {r.status === 'Late' && <Clock className="h-4 w-4 text-natural-secondary" />}
                              <span className="font-bold text-natural-dark font-mono">{r.date}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              {r.remarks && (
                                <span className="text-xs text-natural-secondary italic max-w-[180px] truncate" title={r.remarks}>
                                  "{r.remarks}"
                                </span>
                              )}
                              <span
                                className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                                  r.status === 'Present'
                                    ? 'bg-natural-primary/5 text-natural-primary border border-natural-primary/20'
                                    : r.status === 'Absent'
                                    ? 'bg-natural-accent/5 text-natural-accent border border-natural-accent/20'
                                    : 'bg-natural-sep text-natural-secondary border border-natural-border/40'
                                }`}
                              >
                                {r.status}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-6 text-center text-xs text-natural-muted italic">No attendance records found for this student.</div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-natural-border shadow-xs p-12 text-center text-natural-secondary">
                  <p className="text-sm font-medium">Please register or select a student to analyze history.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
