import React from 'react';
import {
  X,
  Printer,
  FileText,
  Award,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Heart,
  UserCheck
} from 'lucide-react';
import { StudentData } from '../types';
import { getGradeColor, getGradeLabel, PASS_MARK } from '../utils/academicCalculations';

interface ReportCardModalProps {
  student: StudentData | null;
  rank: number;
  totalStudents: number;
  onClose: () => void;
}

export const ReportCardModal: React.FC<ReportCardModalProps> = ({
  student,
  rank,
  totalStudents,
  onClose,
}) => {
  if (!student) return null;

  const gradeStyle = getGradeColor(student.grade);
  const isPassed = student.grade !== 'F';

  const subjects = [
    { name: 'Tamil', score: student.tamil, max: 100 },
    { name: 'English', score: student.english, max: 100 },
    { name: 'Mathematics', score: student.maths, max: 100 },
    { name: 'Science', score: student.science, max: 100 },
    { name: 'Social Science', score: student.social, max: 100 },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadText = () => {
    const textReport = `
================================================================================
                         OFFICIAL ACADEMIC REPORT CARD
================================================================================
Student ID : ${student.student_id.padEnd(20)} Department : ${student.department}
Full Name  : ${student.name.padEnd(20)} Year       : Year ${student.year}
DOB        : ${student.dob.padEnd(20)} Blood Group: ${student.blood_group}
Gender     : ${student.gender.padEnd(20)} Age        : ${student.age}
Email      : ${student.email.padEnd(20)} Phone      : ${student.phone}
Parent     : ${student.parent_name.padEnd(20)} Parent Tel : ${student.parent_phone}
Address    : ${student.address}
--------------------------------------------------------------------------------
Subject                    Max Marks      Passing Marks    Marks Scored   Status
--------------------------------------------------------------------------------
Tamil                         100              35             ${student.tamil.toFixed(1).padStart(5)}        ${student.tamil >= 35 ? 'PASS' : 'FAIL'}
English                       100              35             ${student.english.toFixed(1).padStart(5)}        ${student.english >= 35 ? 'PASS' : 'FAIL'}
Mathematics                   100              35             ${student.maths.toFixed(1).padStart(5)}        ${student.maths >= 35 ? 'PASS' : 'FAIL'}
Science                       100              35             ${student.science.toFixed(1).padStart(5)}        ${student.science >= 35 ? 'PASS' : 'FAIL'}
Social Science                100              35             ${student.social.toFixed(1).padStart(5)}        ${student.social >= 35 ? 'PASS' : 'FAIL'}
--------------------------------------------------------------------------------
Total Marks : ${student.total_marks.toFixed(1)} / 500.0
Percentage  : ${student.percentage.toFixed(2)}%
Grade       : ${student.grade} (${getGradeLabel(student.grade)})
CGPA        : ${student.cgpa.toFixed(2)} / 10.00
Class Rank  : #${rank} of ${totalStudents} students
Attendance  : ${student.attendance.toFixed(1)}% (${student.attendance >= 75 ? 'Good Standing' : 'Low Attendance Alert'})
Result      : ${isPassed ? 'PASSED IN FIRST CLASS' : 'ARREARS PENDING / REAPPEAR'}
================================================================================
Generated via Python Student Management System
    `;

    const blob = new Blob([textReport.trim()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Report_Card_${student.student_id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden transition-all my-8">
        {/* Top Action Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold text-slate-800 dark:text-slate-100">
              Student Academic Report Card
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="report-print-btn"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              id="report-download-txt-btn"
              onClick={handleDownloadText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 transition cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Save .TXT</span>
            </button>
            <button
              id="report-modal-close-btn"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Card Body */}
        <div id="printable-report-card" className="p-6 sm:p-8 space-y-6">
          {/* Institutional Header Banner */}
          <div className="text-center pb-4 border-b-2 border-dashed border-slate-300 dark:border-slate-700">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-emerald-600 text-white font-bold text-xl shadow-md mb-2">
              🎓
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
              Academic Progress Report Card
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Department of {student.department} • Academic Year 2025–2026
            </p>
          </div>

          {/* Student Demographics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-slate-400 block text-[11px]">Student ID</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{student.student_id}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Full Name</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{student.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Academic Cohort</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{student.department} • Year {student.year}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Date of Birth / Age</span>
              <span className="text-slate-700 dark:text-slate-300">{student.dob} ({student.age} yrs)</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Blood Group & Gender</span>
              <span className="text-slate-700 dark:text-slate-300">{student.blood_group} • {student.gender}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Class Rank</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                #{rank} of {totalStudents} students
              </span>
            </div>
            <div className="col-span-2 sm:col-span-3 pt-2 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3 text-slate-400" /> {student.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3 text-slate-400" /> Student: {student.phone}
              </span>
              <span className="flex items-center gap-1">
                <UserCheck className="h-3 w-3 text-slate-400" /> Parent: {student.parent_name} ({student.parent_phone})
              </span>
            </div>
          </div>

          {/* Subject Marks Table */}
          <div className="overflow-hidden border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Subject Name</th>
                  <th className="py-2.5 px-4 text-center">Max Marks</th>
                  <th className="py-2.5 px-4 text-center">Passing Marks</th>
                  <th className="py-2.5 px-4 text-right">Marks Scored</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {subjects.map((sub, idx) => {
                  const passed = sub.score >= PASS_MARK;
                  return (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-100">{sub.name}</td>
                      <td className="py-2.5 px-4 text-center text-slate-500">100</td>
                      <td className="py-2.5 px-4 text-center text-slate-500">35</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-slate-900 dark:text-white">
                        {sub.score.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {passed ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            PASS
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                            FAIL
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary & Evaluation Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Total Marks</span>
              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {student.total_marks.toFixed(1)}{' '}
                <span className="text-xs font-normal text-slate-400">/ 500</span>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Percentage</span>
              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {student.percentage.toFixed(2)}%
              </div>
            </div>

            <div className={`p-3.5 rounded-xl border ${gradeStyle.bg} ${gradeStyle.border}`}>
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Grade Awarded</span>
              <div className={`text-lg sm:text-xl font-black ${gradeStyle.text} mt-0.5`}>
                Grade {student.grade}
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 block uppercase font-medium">CGPA (10.0 Scale)</span>
              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {student.cgpa.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Attendance & Final Outcome Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-slate-900 text-white gap-3">
            <div>
              <div className="text-xs text-slate-400 font-medium">Attendance & Regularity</div>
              <div className="font-bold text-sm text-slate-200 flex items-center gap-1.5 mt-0.5">
                <span>{student.attendance.toFixed(1)}% Recorded Attendance</span>
                {student.attendance >= 75 ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                )}
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400 font-medium">Overall Status</div>
              <div className={`text-sm font-black tracking-wide ${isPassed ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPassed ? 'PASSED IN FIRST CLASS' : 'ARREARS PENDING / REAPPEAR REQUIRED'}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex justify-end">
          <button
            id="report-modal-done-btn"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-800 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
};
