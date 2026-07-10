/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string; // Unique student ID
  rollNumber: string; // Roll number or student code
  name: string;
  classId: string;
  gender: 'Male' | 'Female' | 'Other';
  email?: string;
  phone?: string;
  createdAt: string;
}

export interface Class {
  id: string;
  name: string;
  grade: string;
  roomNumber?: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  id: string; // Unique record ID (classId_date_studentId)
  studentId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedAt: string;
  remarks?: string;
}

export interface Teacher {
  username: string;
  name: string;
  role: string;
}

export type ActiveTab = 'attendance' | 'students' | 'reports';
