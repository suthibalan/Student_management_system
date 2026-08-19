import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  FileCheck,
  GraduationCap,
  ShieldCheck,
  Terminal,
  Zap
} from 'lucide-react';

export const MentorshipGuide: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 text-slate-800 dark:text-slate-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-3">
          <GraduationCap className="h-4 w-4" />
          Senior Python Developer & Engineering Mentor Guide
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
          How the Python Student Management System is Architected
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
          This comprehensive guide explains the core programming principles used in the project:
          Object-Oriented Programming (OOP), atomic JSON persistence, strict input validation,
          and robust exception handling — written to help developers of all levels write cleaner, production-grade Python code.
        </p>
      </div>

      {/* 1. Architecture Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center font-bold">
            <Code2 className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            1. Object-Oriented Design (OOP)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            The <code className="text-emerald-600 dark:text-emerald-400 font-mono">Student</code> class in <code className="font-mono">student.py</code> encapsulates 22 personal, demographic, and academic fields. It handles its own academic calculations (<code className="font-mono">calculate_grade()</code>, <code className="font-mono">calculate_cgpa()</code>) and report card generation.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center font-bold">
            <Database className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            2. Atomic JSON Persistence
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <code className="text-blue-600 dark:text-blue-400 font-mono">DatabaseManager</code> in <code className="font-mono">database.py</code> reads from and writes to <code className="font-mono">students.json</code>. Writes use temporary atomic file swapping to guarantee zero data loss even in the event of unexpected shutdowns.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 flex items-center justify-center font-bold">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            3. Strict Input Validation
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Every user input is validated before entering the system: phone numbers must have exactly 10 digits, emails match standard RFC patterns, age falls between 16–35, and marks are within 0.0–100.0.
          </p>
        </div>
      </div>

      {/* 2. Academic Grading & Pass Rule Explanation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-emerald-600" />
          <span>Academic Evaluation & Grading System Logic</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          The grading algorithm evaluates 5 subjects: <strong>Tamil, English, Mathematics, Science, and Social Science</strong> (100 marks each, 500 total).
        </p>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-850 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-2.5 px-4">Percentage Range</th>
                <th className="py-2.5 px-4">Grade</th>
                <th className="py-2.5 px-4">Classification</th>
                <th className="py-2.5 px-4 text-center">Grade Point</th>
                <th className="py-2.5 px-4">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-2.5 px-4 font-bold">90.0% – 100.0%</td>
                <td className="py-2.5 px-4 font-black text-emerald-600">O</td>
                <td className="py-2.5 px-4">Outstanding (Distinction)</td>
                <td className="py-2.5 px-4 text-center font-semibold">10.0</td>
                <td className="py-2.5 px-4 text-emerald-600">All subjects ≥ 35</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold">80.0% – 89.9%</td>
                <td className="py-2.5 px-4 font-black text-emerald-600">A+</td>
                <td className="py-2.5 px-4">Excellent (First Class)</td>
                <td className="py-2.5 px-4 text-center font-semibold">9.0</td>
                <td className="py-2.5 px-4 text-emerald-600">All subjects ≥ 35</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold">70.0% – 79.9%</td>
                <td className="py-2.5 px-4 font-black text-blue-600">A</td>
                <td className="py-2.5 px-4">Very Good (First Class)</td>
                <td className="py-2.5 px-4 text-center font-semibold">8.0</td>
                <td className="py-2.5 px-4 text-emerald-600">All subjects ≥ 35</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold">60.0% – 69.9%</td>
                <td className="py-2.5 px-4 font-black text-blue-600">B+</td>
                <td className="py-2.5 px-4">Good (Second Class)</td>
                <td className="py-2.5 px-4 text-center font-semibold">7.0</td>
                <td className="py-2.5 px-4 text-emerald-600">All subjects ≥ 35</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold">50.0% – 59.9%</td>
                <td className="py-2.5 px-4 font-black text-amber-600">B</td>
                <td className="py-2.5 px-4">Average (Second Class)</td>
                <td className="py-2.5 px-4 text-center font-semibold">6.0</td>
                <td className="py-2.5 px-4 text-emerald-600">All subjects ≥ 35</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold">35.0% – 49.9%</td>
                <td className="py-2.5 px-4 font-black text-amber-600">C</td>
                <td className="py-2.5 px-4">Pass Threshold</td>
                <td className="py-2.5 px-4 text-center font-semibold">5.0</td>
                <td className="py-2.5 px-4 text-emerald-600">All subjects ≥ 35</td>
              </tr>
              <tr className="bg-rose-50/50 dark:bg-rose-950/20">
                <td className="py-2.5 px-4 font-bold">&lt; 35% or any subject &lt; 35</td>
                <td className="py-2.5 px-4 font-black text-rose-600">F</td>
                <td className="py-2.5 px-4">Fail / Arrears Pending</td>
                <td className="py-2.5 px-4 text-center font-semibold">0.0</td>
                <td className="py-2.5 px-4 text-rose-600">Requires Reappearance</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Step-by-Step Execution Guide */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Terminal className="h-5 w-5 text-emerald-600" />
          <span>How to Run Locally on Your Computer</span>
        </h3>

        <div className="space-y-3 text-xs sm:text-sm">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white block mb-1">Step 1: Download & Extract</span>
            <p className="text-slate-600 dark:text-slate-400">
              Click the <strong>Download Python Code</strong> button at the top of the screen to download <code className="font-mono bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded">Student_Management_System_Python.zip</code>, then unzip it.
            </p>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white block mb-1">Step 2: Open Terminal / Command Prompt</span>
            <pre className="mt-1 p-2.5 bg-slate-950 text-emerald-400 font-mono text-xs rounded-lg overflow-x-auto">
              cd Student_Management_System
            </pre>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white block mb-1">Step 3: Launch Program</span>
            <pre className="mt-1 p-2.5 bg-slate-950 text-emerald-400 font-mono text-xs rounded-lg overflow-x-auto">
              python3 main.py
            </pre>
            <p className="text-slate-500 text-xs mt-1">
              On Windows, you can simply type <code className="font-mono">python main.py</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
