/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, Class, AttendanceRecord } from '../types';

export const INITIAL_CLASSES: Class[] = [
  { id: 'c1', name: 'Science Sec A', grade: 'Grade 10', roomNumber: 'Lab 102' },
  { id: 'c2', name: 'Mathematics', grade: 'Grade 11', roomNumber: 'Room 304' },
  { id: 'c3', name: 'English Lit', grade: 'Grade 12', roomNumber: 'Room 201' },
];

export const INITIAL_STUDENTS: Student[] = [
  // Class 1 (Science Sec A)
  { id: 's1', rollNumber: 'SCI-101', name: 'Alexander Wright', classId: 'c1', gender: 'Male', email: 'alex.wright@school.edu', phone: '555-0101', createdAt: '2026-06-01T08:00:00Z' },
  { id: 's2', rollNumber: 'SCI-102', name: 'Sophia Chen', classId: 'c1', gender: 'Female', email: 'sophia.chen@school.edu', phone: '555-0102', createdAt: '2026-06-01T08:05:00Z' },
  { id: 's3', rollNumber: 'SCI-103', name: 'Benjamin Brooks', classId: 'c1', gender: 'Male', email: 'ben.brooks@school.edu', phone: '555-0103', createdAt: '2026-06-01T08:10:00Z' },
  { id: 's4', rollNumber: 'SCI-104', name: 'Olivia Martinez', classId: 'c1', gender: 'Female', email: 'olivia.m@school.edu', phone: '555-0104', createdAt: '2026-06-01T08:15:00Z' },
  { id: 's5', rollNumber: 'SCI-105', name: 'Daniel Kim', classId: 'c1', gender: 'Male', email: 'daniel.kim@school.edu', phone: '555-0105', createdAt: '2026-06-01T08:20:00Z' },

  // Class 2 (Mathematics)
  { id: 's6', rollNumber: 'MAT-201', name: 'Emily Watson', classId: 'c2', gender: 'Female', email: 'emily.w@school.edu', phone: '555-0201', createdAt: '2026-06-01T08:00:00Z' },
  { id: 's7', rollNumber: 'MAT-202', name: 'Ethan Hunt', classId: 'c2', gender: 'Male', email: 'ethan.hunt@school.edu', phone: '555-0202', createdAt: '2026-06-01T08:05:00Z' },
  { id: 's8', rollNumber: 'MAT-203', name: 'Ava Taylor', classId: 'c2', gender: 'Female', email: 'ava.taylor@school.edu', phone: '555-0203', createdAt: '2026-06-01T08:10:00Z' },
  { id: 's9', rollNumber: 'MAT-204', name: 'Lucas Gray', classId: 'c2', gender: 'Male', email: 'lucas.gray@school.edu', phone: '555-0204', createdAt: '2026-06-01T08:15:00Z' },
  { id: 's10', rollNumber: 'MAT-205', name: 'Mia Patel', classId: 'c2', gender: 'Female', email: 'mia.patel@school.edu', phone: '555-0205', createdAt: '2026-06-01T08:20:00Z' },

  // Class 3 (English Lit)
  { id: 's11', rollNumber: 'ENG-301', name: 'William Turner', classId: 'c3', gender: 'Male', email: 'will.turner@school.edu', phone: '555-0301', createdAt: '2026-06-01T08:00:00Z' },
  { id: 's12', rollNumber: 'ENG-302', name: 'Emma Watson', classId: 'c3', gender: 'Female', email: 'emma.w@school.edu', phone: '555-0302', createdAt: '2026-06-01T08:05:00Z' },
  { id: 's13', rollNumber: 'ENG-303', name: 'James Rodriguez', classId: 'c3', gender: 'Male', email: 'james.r@school.edu', phone: '555-0303', createdAt: '2026-06-01T08:10:00Z' },
  { id: 's14', rollNumber: 'ENG-304', name: 'Chloe Jenkins', classId: 'c3', gender: 'Female', email: 'chloe.j@school.edu', phone: '555-0304', createdAt: '2026-06-01T08:15:00Z' },
  { id: 's15', rollNumber: 'ENG-305', name: 'Noah Alvarez', classId: 'c3', gender: 'Male', email: 'noah.a@school.edu', phone: '555-0305', createdAt: '2026-06-01T08:20:00Z' },
];

// Seed attendance for the last 5 school days (excluding today, so they can test marking attendance for today)
const getPastDates = (): string[] => {
  const dates: string[] = [];
  const today = new Date();
  let count = 0;
  let offset = 1;

  while (count < 5) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const dayOfWeek = d.getDay();
    // Skip Saturday (6) and Sunday (0) to simulate normal school days
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const date = String(d.getDate()).padStart(2, '0');
      dates.push(`${year}-${month}-${date}`);
      count++;
    }
    offset++;
  }
  return dates.reverse(); // oldest to newest
};

export const generateInitialAttendance = (): AttendanceRecord[] => {
  const pastDates = getPastDates();
  const records: AttendanceRecord[] = [];

  pastDates.forEach((date) => {
    INITIAL_STUDENTS.forEach((student) => {
      // Deterministic but seemingly random attendance to make analytics look realistic
      const hash = (student.name.charCodeAt(0) + date.charCodeAt(9)) % 10;
      let status: 'Present' | 'Absent' | 'Late' = 'Present';
      
      if (hash === 2) {
        status = 'Absent';
      } else if (hash === 5) {
        status = 'Late';
      }

      records.push({
        id: `${student.classId}_${date}_${student.id}`,
        studentId: student.id,
        classId: student.classId,
        date,
        status,
        markedAt: `${date}T09:00:00.000Z`,
        remarks: status === 'Late' ? 'Late bus' : status === 'Absent' ? 'Family emergency' : undefined
      });
    });
  });

  return records;
};
