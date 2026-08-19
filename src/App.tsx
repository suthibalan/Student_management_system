/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StudentDirectory } from './components/StudentDirectory';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { TerminalSimulator } from './components/TerminalSimulator';
import { CodeInspector } from './components/CodeInspector';
import { MentorshipGuide } from './components/MentorshipGuide';
import { StudentFormModal } from './components/StudentFormModal';
import { ReportCardModal } from './components/ReportCardModal';
import { StudentData, ActiveTab } from './types';
import { INITIAL_STUDENTS } from './data/initialStudents';
import { downloadProjectZip } from './utils/zipExport';
import {
  Users,
  Trophy,
  Plus,
  Terminal,
  FileSpreadsheet,
  Download,
  Award,
  Sparkles,
  BookOpen,
  ArrowRight
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [students, setStudents] = useState<StudentData[]>(() => {
    try {
      const saved = localStorage.getItem('sms_students');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to initial
    }
    return INITIAL_STUDENTS;
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentData | null>(null);
  const [viewingReportStudent, setViewingReportStudent] = useState<StudentData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('sms_students', JSON.stringify(students));
    } catch (err) {
      console.error('Storage save error:', err);
    }
  }, [students]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // Add or Update student
  const handleSaveStudent = (savedStudent: StudentData) => {
    setStudents((prev) => {
      const exists = prev.some((s) => s.student_id === savedStudent.student_id);
      if (exists) {
        return prev.map((s) => (s.student_id === savedStudent.student_id ? savedStudent : s));
      } else {
        return [savedStudent, ...prev];
      }
    });

    setIsFormOpen(false);
    setEditingStudent(null);
    showToast(`Student ${savedStudent.name} (${savedStudent.student_id}) saved successfully!`);
  };

  // Delete student
  const handleDeleteStudent = (studentId: string) => {
    const target = students.find((s) => s.student_id === studentId);
    if (!target) return;

    if (window.confirm(`Are you sure you want to delete ${target.name} (${studentId})?`)) {
      setStudents((prev) => prev.filter((s) => s.student_id !== studentId));
      showToast(`Student ${target.name} (${studentId}) was deleted.`);
    }
  };

  // Export CSV
  const handleExportCsv = () => {
    if (students.length === 0) {
      alert('No student records to export.');
      return;
    }

    const headers = [
      'Student ID', 'Name', 'Age', 'Gender', 'Department', 'Year',
      'Phone', 'Email', 'Address', 'DOB', 'Blood Group',
      'Parent Name', 'Parent Phone',
      'Tamil', 'English', 'Maths', 'Science', 'Social',
      'Total Marks', 'Percentage', 'Grade', 'CGPA', 'Attendance'
    ];

    const rows = students.map((s) => [
      s.student_id,
      `"${s.name}"`,
      s.age,
      s.gender,
      s.department,
      s.year,
      `"${s.phone}"`,
      s.email,
      `"${s.address}"`,
      s.dob,
      s.blood_group,
      `"${s.parent_name}"`,
      `"${s.parent_phone}"`,
      s.tamil,
      s.english,
      s.maths,
      s.science,
      s.social,
      s.total_marks,
      s.percentage,
      s.grade,
      s.cgpa,
      s.attendance
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`Exported ${students.length} student records to students_export.csv`);
  };

  const handleDownloadZip = async () => {
    try {
      await downloadProjectZip();
      showToast('Downloaded complete Python project ZIP archive!');
    } catch (err) {
      console.error(err);
      alert('Failed to generate ZIP archive.');
    }
  };

  // Rank calculation helper for modal
  const getStudentRank = (studentId: string): number => {
    const sorted = [...students].sort((a, b) => b.total_marks - a.total_marks);
    const index = sorted.findIndex((s) => s.student_id === studentId);
    return index !== -1 ? index + 1 : 1;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-400/30 animate-bounce">
          <span>✔</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentCount={students.length}
        onDownloadZip={handleDownloadZip}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Hero Welcome Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 p-6 sm:p-10 shadow-2xl">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Python 3.12+ CRUD & Academic Management System</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                  Student Management System
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  A complete, professional, beginner-friendly educational management project.
                  Features 21 core operations, atomic JSON storage, 5-subject evaluation (Tamil, English, Maths, Science, Social),
                  automated grade assignment, analytics, and an interactive terminal console.
                </p>

                {/* Hero Quick Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-4">
                  <button
                    id="hero-add-student-btn"
                    onClick={() => {
                      setEditingStudent(null);
                      setIsFormOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow-lg hover:shadow-emerald-500/25 transition cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Student</span>
                  </button>

                  <button
                    id="hero-open-terminal-btn"
                    onClick={() => setActiveTab('terminal')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold border border-slate-700 transition cursor-pointer"
                  >
                    <Terminal className="h-4 w-4 text-emerald-400" />
                    <span>Launch Terminal Emulator</span>
                  </button>

                  <button
                    id="hero-view-code-btn"
                    onClick={() => setActiveTab('code')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold border border-slate-700 transition cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-teal-400" />
                    <span>View & Download Source Code</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Analytics & Spotlight */}
            <AnalyticsDashboard
              students={students}
              onViewReportCard={(s) => setViewingReportStudent(s)}
            />

            {/* Recent Students Directory Preview */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Enrolled Students Overview
                  </h3>
                  <p className="text-xs text-slate-500">
                    Quick view of student cohort. Open the directory for full filtering and search.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('directory')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>Open Full Directory</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <StudentDirectory
                students={students}
                onAddStudent={() => {
                  setEditingStudent(null);
                  setIsFormOpen(true);
                }}
                onEditStudent={(s) => {
                  setEditingStudent(s);
                  setIsFormOpen(true);
                }}
                onDeleteStudent={handleDeleteStudent}
                onViewReportCard={(s) => setViewingReportStudent(s)}
                onExportCsv={handleExportCsv}
              />
            </div>
          </div>
        )}

        {/* Directory Tab */}
        {activeTab === 'directory' && (
          <StudentDirectory
            students={students}
            onAddStudent={() => {
              setEditingStudent(null);
              setIsFormOpen(true);
            }}
            onEditStudent={(s) => {
              setEditingStudent(s);
              setIsFormOpen(true);
            }}
            onDeleteStudent={handleDeleteStudent}
            onViewReportCard={(s) => setViewingReportStudent(s)}
            onExportCsv={handleExportCsv}
          />
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            students={students}
            onViewReportCard={(s) => setViewingReportStudent(s)}
          />
        )}

        {/* Python Terminal Simulator Tab */}
        {activeTab === 'terminal' && (
          <TerminalSimulator
            students={students}
            onAddStudent={() => {
              setEditingStudent(null);
              setIsFormOpen(true);
            }}
            onRefreshData={() => setStudents([...students])}
          />
        )}

        {/* Source Code Explorer Tab */}
        {activeTab === 'code' && (
          <CodeInspector onDownloadZip={handleDownloadZip} />
        )}

        {/* Mentorship Guide Tab */}
        {activeTab === 'guide' && <MentorshipGuide />}
      </main>

      {/* Add / Edit Student Modal */}
      <StudentFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        initialData={editingStudent}
        existingIds={students.map((s) => s.student_id)}
      />

      {/* Official Student Report Card Modal */}
      <ReportCardModal
        student={viewingReportStudent}
        rank={viewingReportStudent ? getStudentRank(viewingReportStudent.student_id) : 1}
        totalStudents={students.length}
        onClose={() => setViewingReportStudent(null)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Student Management System in Python 3.12+ (Standard Library Architecture)</span>
          <span>Zero external dependencies • JSON Storage • Built-in Validations & Analytics</span>
        </div>
      </footer>
    </div>
  );
}
