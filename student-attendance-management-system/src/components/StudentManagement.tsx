/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Edit2, Trash2, X, Users, UserPlus, Filter, GraduationCap } from 'lucide-react';
import { Student, Class } from '../types';

interface StudentManagementProps {
  students: Student[];
  classes: Class[];
  onAddStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
}

export default function StudentManagement({
  students,
  classes,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
}: StudentManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [classId, setClassId] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');

  // Handle open modal for ADD
  const handleOpenAdd = () => {
    setEditingStudent(null);
    setName('');
    setRollNumber('');
    setClassId(classes[0]?.id || '');
    setGender('Male');
    setEmail('');
    setPhone('');
    setFormError('');
    setIsFormOpen(true);
  };

  // Handle open modal for EDIT
  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setName(student.name);
    setRollNumber(student.rollNumber);
    setClassId(student.classId);
    setGender(student.gender);
    setEmail(student.email || '');
    setPhone(student.phone || '');
    setFormError('');
    setIsFormOpen(true);
  };

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!name.trim() || !rollNumber.trim() || !classId) {
      setFormError('Please fill in all required fields (Name, Roll Number, Class).');
      return;
    }

    // Check if roll number already exists (excluding current student being edited)
    const duplicateRoll = students.find(
      (s) => s.rollNumber.toLowerCase() === rollNumber.trim().toLowerCase() && s.id !== editingStudent?.id
    );
    if (duplicateRoll) {
      setFormError(`Roll number "${rollNumber}" is already assigned to ${duplicateRoll.name}.`);
      return;
    }

    if (editingStudent) {
      onEditStudent({
        ...editingStudent,
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        classId,
        gender,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      });
    } else {
      onAddStudent({
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        classId,
        gender,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      });
    }

    setIsFormOpen(false);
  };

  // Filter students
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClassId === 'all' || student.classId === selectedClassId;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-natural-border shadow-xs">
        <div>
          <h2 className="text-2xl font-serif font-bold text-natural-dark flex items-center gap-2">
            <Users className="h-6 w-6 text-natural-primary" />
            Student Management
          </h2>
          <p className="text-xs text-natural-secondary mt-1 font-medium">
            Total registered students: {students.length}
          </p>
        </div>

        <button
          type="button"
          id="btn-add-student"
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-natural-primary hover:bg-opacity-95 text-white rounded-lg text-sm font-bold transition-all shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Student
        </button>
      </div>

      {/* Filters and List */}
      <div className="bg-white rounded-2xl border border-natural-border shadow-xs overflow-hidden">
        {/* Filter bar */}
        <div className="p-4 border-b border-natural-sep flex flex-col sm:flex-row gap-3 bg-natural-light-card">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-natural-secondary" />
            <input
              type="text"
              id="search-students"
              placeholder="Search by name or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-full border border-natural-border rounded-lg text-sm placeholder-natural-secondary/60 text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-white"
            />
          </div>

          <div className="flex items-center gap-2 min-w-[200px]">
            <Filter className="h-4 w-4 text-natural-secondary shrink-0" />
            <select
              id="filter-class"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full border border-natural-border rounded-lg py-2 px-3 text-sm text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-white"
            >
              <option value="all">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.grade})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Students Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-natural-sep">
            <thead className="bg-natural-light-card border-b border-natural-border">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-natural-secondary uppercase tracking-wider">
                  Roll No
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-natural-secondary uppercase tracking-wider">
                  Name
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-natural-secondary uppercase tracking-wider">
                  Class
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-natural-secondary uppercase tracking-wider">
                  Gender
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-natural-secondary uppercase tracking-wider">
                  Contact
                </th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-natural-secondary uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-natural-sep">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => {
                  const studentClass = classes.find((c) => c.id === student.classId);
                  return (
                    <tr key={student.id} className="hover:bg-natural-row-hover transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-natural-secondary font-semibold">
                        {student.rollNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-serif font-bold text-natural-dark">{student.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {studentClass ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-natural-primary/5 text-natural-primary border border-natural-primary/20">
                            <GraduationCap className="h-3.5 w-3.5 text-natural-primary" />
                            {studentClass.name}
                          </span>
                        ) : (
                          <span className="text-xs text-natural-accent italic">Unknown Class</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-natural-secondary font-medium">
                        {student.gender}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-natural-text">{student.email || <span className="text-natural-muted italic text-xs font-normal">No email</span>}</div>
                        {student.phone && <div className="text-xs text-natural-secondary font-mono mt-0.5">{student.phone}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            id={`btn-edit-${student.id}`}
                            onClick={() => handleOpenEdit(student)}
                            className="p-1.5 text-natural-secondary hover:text-natural-primary hover:bg-natural-row-hover rounded-md transition-colors cursor-pointer"
                            title="Edit Student"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            id={`btn-delete-${student.id}`}
                            onClick={() => {
                              if (confirm(`Are you sure you want to remove student "${student.name}" (Roll: ${student.rollNumber})? This will permanently delete their profile.`)) {
                                onDeleteStudent(student.id);
                              }
                            }}
                            className="p-1.5 text-natural-secondary hover:text-natural-accent hover:bg-natural-accent/10 rounded-md transition-colors cursor-pointer"
                            title="Delete Student"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-natural-secondary bg-white">
                    <p className="text-sm font-medium">No students found matching filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Dialog Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsFormOpen(false)}
                className="fixed inset-0 transition-opacity bg-natural-dark/40 backdrop-blur-xs"
              />

              {/* Center trick */}
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                &#8203;
              </span>

              {/* Modal panel */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="inline-block w-full max-w-lg p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl border border-natural-border"
              >
                <div className="flex items-center justify-between pb-4 border-b border-natural-sep">
                  <h3 className="text-lg font-serif font-bold text-natural-dark flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-natural-primary" />
                    {editingStudent ? 'Edit Student Details' : 'Add New Student'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="p-1 text-natural-secondary hover:text-natural-primary rounded-lg hover:bg-natural-row-hover transition-colors cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {formError && (
                  <div className="my-4 p-3 bg-natural-accent/10 border-l-4 border-natural-accent text-xs text-natural-accent rounded-r-md font-medium">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-4 space-y-4" id="student-form">
                  <div>
                    <label htmlFor="student-name" className="block text-sm font-semibold text-natural-text">
                      Full Name <span className="text-natural-accent">*</span>
                    </label>
                    <input
                      type="text"
                      id="student-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 block w-full rounded-lg border border-natural-border py-2.5 px-3 text-natural-dark text-sm focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-natural-light-card"
                      placeholder="e.g. Liam Johnson"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="student-roll" className="block text-sm font-semibold text-natural-text">
                        Roll Number / ID <span className="text-natural-accent">*</span>
                      </label>
                      <input
                        type="text"
                        id="student-roll"
                        required
                        value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value)}
                        className="mt-1.5 block w-full rounded-lg border border-natural-border py-2.5 px-3 text-natural-dark text-sm focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-natural-light-card font-mono"
                        placeholder="e.g. SCI-106"
                      />
                    </div>

                    <div>
                      <label htmlFor="student-class" className="block text-sm font-semibold text-natural-text">
                        Assign Class <span className="text-natural-accent">*</span>
                      </label>
                      <select
                        id="student-class"
                        required
                        value={classId}
                        onChange={(e) => setClassId(e.target.value)}
                        className="mt-1.5 block w-full rounded-lg border border-natural-border py-2.5 px-3 text-natural-dark text-sm focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-white"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.grade})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-natural-text mb-1.5">
                      Gender <span className="text-natural-accent">*</span>
                    </label>
                    <div className="flex gap-6">
                      {['Male', 'Female', 'Other'].map((g) => (
                        <label key={g} className="flex items-center gap-2 text-sm text-natural-text cursor-pointer font-medium">
                          <input
                            type="radio"
                            name="gender"
                            value={g}
                            checked={gender === g}
                            onChange={() => setGender(g as any)}
                            className="h-4 w-4 text-natural-primary focus:ring-natural-primary border-natural-border"
                          />
                          {g}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="student-email" className="block text-sm font-semibold text-natural-text">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="student-email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 block w-full rounded-lg border border-natural-border py-2.5 px-3 text-natural-dark text-sm focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-natural-light-card"
                        placeholder="parent@example.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="student-phone" className="block text-sm font-semibold text-natural-text">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="student-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 block w-full rounded-lg border border-natural-border py-2.5 px-3 text-natural-dark text-sm focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary bg-natural-light-card font-mono"
                        placeholder="555-0100"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-natural-sep">
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="px-4 py-2 border border-natural-border rounded-lg text-sm font-bold text-natural-text hover:bg-natural-row-hover transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      id="btn-save-student"
                      className="px-5 py-2 bg-natural-primary hover:bg-opacity-95 text-white rounded-lg text-sm font-bold transition-all shadow-xs cursor-pointer"
                    >
                      {editingStudent ? 'Update Profile' : 'Register Student'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
