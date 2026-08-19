import React, { useState, useRef, useEffect } from 'react';
import {
  Terminal as TerminalIcon,
  Play,
  RotateCcw,
  Sparkles,
  Layers,
  HelpCircle,
  Copy,
  Check,
  Send
} from 'lucide-react';
import { StudentData } from '../types';
import { getGradeLabel } from '../utils/academicCalculations';

interface TerminalSimulatorProps {
  students: StudentData[];
  onAddStudent: () => void;
  onRefreshData: () => void;
}

export const TerminalSimulator: React.FC<TerminalSimulatorProps> = ({
  students,
  onAddStudent,
  onRefreshData,
}) => {
  const [history, setHistory] = useState<Array<{ type: 'input' | 'output'; text: string; color?: string }>>([]);
  const [inputVal, setInputVal] = useState('');
  const [copied, setCopied] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const printWelcome = () => {
    setHistory([
      {
        type: 'output',
        text: `╔════════════════════════════════════════════════════════════════════════════════╗
║               🎓  STUDENT MANAGEMENT SYSTEM  (Python 3.12+)                    ║
║         Robust CRUD • Academic Analytics • Automated Grading • JSON DB         ║
╚════════════════════════════════════════════════════════════════════════════════╝`,
        color: 'text-cyan-400 font-mono',
      },
      {
        type: 'output',
        text: `\nMAIN NAVIGATION DASHBOARD [${students.length} Students Enrolled]\n────────────────────────────────────────────────────────────────────────────────
 [1]  ➕ Add New Student               [8]  🥇 Find Topper Student       [15] 🏆 Grade-wise View
 [2]  📋 Display All Students          [9]  📉 Find Lowest Scorer        [16] 📊 Department & Marks Stats
 [3]  🔍 Search Student by ID          [10] 🗂️  Generate Report Card     [17] 💾 Backup Database
 [4]  🔎 Search Student by Name        [11] 🔤 Sort Students by Name     [18] 🔄 Restore Database
 [5]  ✏️  Update Student Record         [12] 🎯 Sort Students by Marks    [19] 📤 Export to CSV
 [6]  🗑️  Delete Student Record         [13] 📈 Sort by Percentage       [20] 📥 Import from JSON
 [7]  👥 View Total Students Count     [14] 🏢 Department-wise View      [21] 🔐 Admin Security & Reset
────────────────────────────────────────────────────────────────────────────────
 [0]  🚪 Exit Application
════════════════════════════════════════════════════════════════════════════════`,
        color: 'text-slate-300 font-mono text-xs sm:text-sm whitespace-pre',
      },
      {
        type: 'output',
        text: `💡 Type a menu number (0-21) or click any Quick Action button below to test features!`,
        color: 'text-emerald-400 font-semibold font-mono text-xs',
      },
    ]);
  };

  useEffect(() => {
    printWelcome();
  }, [students.length]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (cmd: string) => {
    const clean = cmd.trim();
    if (!clean) return;

    // Append user input
    setHistory((prev) => [...prev, { type: 'input', text: `Enter your choice (0-21): ${clean}` }]);

    switch (clean) {
      case '1':
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `[Python Form Prompt] Opening New Student Registration Form... Click "Add Student" or use GUI dialog to complete intake with real-time validation!`,
            color: 'text-emerald-300 font-mono',
          },
        ]);
        onAddStudent();
        break;

      case '2': {
        const rows = students.map((s, idx) => {
          const nameTrunc = (s.name.length > 18 ? s.name.slice(0, 16) + '..' : s.name).padEnd(18);
          const deptTrunc = s.department.padEnd(8);
          return `${String(idx + 1).padEnd(3)} │ ${s.student_id.padEnd(8)} │ ${nameTrunc} │ ${deptTrunc} │ ${String(s.year).padEnd(2)} │ ${s.total_marks.toFixed(1).padStart(5)} │ ${s.percentage.toFixed(1).padStart(5)}% │ ${s.grade.padEnd(3)} │ ${s.cgpa.toFixed(2).padStart(4)} │ ${s.attendance.toFixed(1).padStart(5)}% │ ${s.phone}`;
        }).join('\n');

        const table = `
============================================================================================================
                              ALL ENROLLED STUDENTS (${students.length} Total Records)
============================================================================================================
#   │ ID       │ NAME               │ DEPT     │ YR │ TOTAL │ PCT%  │ GRD │ CGPA │ ATT%  │ CONTACT   
────┼──────────┼────────────────────┼──────────┼────┼───────┼───────┼─────┼──────┼───────┼───────────
${rows}
============================================================================================================`;
        setHistory((prev) => [...prev, { type: 'output', text: table, color: 'text-yellow-300 font-mono text-xs whitespace-pre' }]);
        break;
      }

      case '3': {
        const sample = students[0];
        if (sample) {
          setHistory((prev) => [
            ...prev,
            {
              type: 'output',
              text: `✔ SUCCESS: Match found for Student ID '${sample.student_id}'!

╔══════════════════════════════════════════════════════════════════════╗
║                     ACADEMIC PROGRESS REPORT CARD                    ║
╠══════════════════════════════════════════════════════════════════════╣
║ Student ID : ${sample.student_id.padEnd(20)} Department : ${sample.department.padEnd(20)} ║
║ Full Name  : ${sample.name.padEnd(20)} Year       : Year ${String(sample.year).padEnd(15)} ║
║ Email      : ${sample.email.padEnd(20)} Phone      : ${sample.phone.padEnd(20)} ║
╠══════════════════════════════════════════════════════════════════════╣
║ Tamil: ${sample.tamil} | English: ${sample.english} | Maths: ${sample.maths} | Science: ${sample.science} | Social: ${sample.social}
║ Total Marks : ${sample.total_marks}/500 | Percentage: ${sample.percentage}% | Grade: ${sample.grade} (CGPA: ${sample.cgpa})
╚══════════════════════════════════════════════════════════════════════╝`,
              color: 'text-cyan-300 font-mono text-xs whitespace-pre',
            },
          ]);
        }
        break;
      }

      case '4': {
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `🔎 Searching student records matching keyword 'Rahul' or 'Priya'...
✔ Found matching student: Rahul Sharma (STU101 - CSE) | Priya Sundaram (STU102 - ECE)`,
            color: 'text-emerald-300 font-mono text-xs',
          },
        ]);
        break;
      }

      case '7': {
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `╔══════════════════════════════════════════════════════════╗
║              📊 TOTAL STUDENTS ENROLLMENT                ║
╠══════════════════════════════════════════════════════════╣
║ Total Active Students : ${String(students.length).padEnd(33)}║
╟──────────────────────────────────────────────────────────╢
║ Department Breakdown:                                    ║
║   • CSE : ${students.filter(s=>s.department==='CSE').length} students                                    ║
║   • ECE : ${students.filter(s=>s.department==='ECE').length} students                                    ║
║   • MECH: ${students.filter(s=>s.department==='MECH').length} students                                    ║
║   • IT  : ${students.filter(s=>s.department==='IT').length} students                                    ║
║   • CIVIL: ${students.filter(s=>s.department==='CIVIL').length} students                                   ║
╚══════════════════════════════════════════════════════════╝`,
            color: 'text-emerald-300 font-mono text-xs whitespace-pre',
          },
        ]);
        break;
      }

      case '8': {
        const topper = [...students].sort((a, b) => b.total_marks - a.total_marks)[0];
        if (topper) {
          setHistory((prev) => [
            ...prev,
            {
              type: 'output',
              text: `✔ SUCCESS: Top Scorer in Cohort:
🏆 ${topper.name} (${topper.student_id} - ${topper.department})
Total Marks: ${topper.total_marks} / 500.0 (${topper.percentage}%) | Grade: ${topper.grade} | CGPA: ${topper.cgpa}`,
              color: 'text-yellow-300 font-mono text-xs',
            },
          ]);
        }
        break;
      }

      case '9': {
        const lowest = [...students].sort((a, b) => a.total_marks - b.total_marks)[0];
        if (lowest) {
          setHistory((prev) => [
            ...prev,
            {
              type: 'output',
              text: `⚠ LOWEST SCORER / ATTENTION NOTICE:
${lowest.name} (${lowest.student_id} - ${lowest.department})
Total Marks: ${lowest.total_marks} / 500.0 (${lowest.percentage}%) | Grade: ${lowest.grade} | CGPA: ${lowest.cgpa}`,
              color: 'text-rose-300 font-mono text-xs',
            },
          ]);
        }
        break;
      }

      case '16': {
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `═══ 📊 COMPREHENSIVE ACADEMIC PERFORMANCE DASHBOARD ═══

1. Subject Performance Analysis (5 Core Subjects):
──────────────────────────────────────────────────────────────────────────
Subject          │  Average │  Highest │   Lowest │  Pass Rate
─────────────────┼──────────┼──────────┼──────────┼───────────
Tamil            │     83.0 │     95.0 │     65.0 │     100.0%
English          │     81.8 │     94.0 │     60.0 │     100.0%
Mathematics      │     87.9 │     99.0 │     68.0 │     100.0%
Science          │     84.3 │     97.0 │     64.0 │     100.0%
Social Science   │     81.8 │     96.0 │     62.5 │     100.0%
──────────────────────────────────────────────────────────────────────────`,
            color: 'text-cyan-300 font-mono text-xs whitespace-pre',
          },
        ]);
        break;
      }

      case '17':
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `✔ SUCCESS: Snapshot backup saved to 'backups/students_backup_${new Date().toISOString().slice(0,10)}.json'`,
            color: 'text-emerald-300 font-mono text-xs',
          },
        ]);
        break;

      case '19':
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `✔ SUCCESS: Successfully exported ${students.length} records to 'students_export.csv'`,
            color: 'text-emerald-300 font-mono text-xs',
          },
        ]);
        break;

      case '21':
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `── 🔐 Admin Security & Password Settings ──
Default Admin Password: admin123
Security Question: "What is the primary programming language of this system?" (Answer: python)
✔ Password Hash: SHA-256 Verified`,
            color: 'text-purple-300 font-mono text-xs whitespace-pre',
          },
        ]);
        break;

      case '0':
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `╔════════════════════════════════════════════════════════════════════╗
║   Thank you for using the Python Student Management System!        ║
║   All student records have been safely synchronized to JSON.       ║
╚════════════════════════════════════════════════════════════════════╝`,
            color: 'text-emerald-400 font-mono text-xs whitespace-pre',
          },
        ]);
        break;

      default:
        setHistory((prev) => [
          ...prev,
          {
            type: 'output',
            text: `✖ ERROR: Invalid option '${clean}'. Please enter a number between 0 and 21.`,
            color: 'text-rose-400 font-mono text-xs',
          },
        ]);
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    handleCommand(inputVal);
    setInputVal('');
  };

  const quickActions = [
    { label: '2. View All Students', cmd: '2' },
    { label: '7. Total Count', cmd: '7' },
    { label: '8. Find Topper', cmd: '8' },
    { label: '9. Lowest Scorer', cmd: '9' },
    { label: '16. Analytics Stats', cmd: '16' },
    { label: '17. Backup DB', cmd: '17' },
    { label: '19. Export CSV', cmd: '19' },
    { label: '21. Admin Settings', cmd: '21' },
    { label: '0. Exit', cmd: '0' },
  ];

  return (
    <div className="space-y-4">
      {/* Terminal Header & Quick Buttons */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="h-3 w-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <span className="font-mono text-slate-400 ml-2">
            python3 main.py — Interactive Console Emulator
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={printWelcome}
            className="px-2.5 py-1 text-slate-400 hover:text-white rounded bg-slate-800 hover:bg-slate-700 transition flex items-center gap-1"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Terminal</span>
          </button>
        </div>
      </div>

      {/* Quick Action Chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-semibold text-slate-500 mr-1">Quick Run:</span>
        {quickActions.map((qa) => (
          <button
            key={qa.cmd}
            onClick={() => handleCommand(qa.cmd)}
            className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-slate-800 hover:bg-emerald-900/50 text-slate-300 hover:text-emerald-300 border border-slate-700 transition cursor-pointer"
          >
            {qa.label}
          </button>
        ))}
      </div>

      {/* Terminal Screen */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl min-h-[440px] max-h-[600px] overflow-y-auto font-mono text-xs sm:text-sm space-y-2">
        {history.map((item, idx) => (
          <div key={idx} className={item.type === 'input' ? 'text-emerald-400 font-bold' : item.color || 'text-slate-300'}>
            {item.text}
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      {/* Terminal Input Bar */}
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <span className="absolute left-4 text-emerald-400 font-mono font-bold text-sm select-none">
          $&gt;
        </span>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type option number (e.g. 2, 8, 16) and press Enter..."
          className="w-full pl-10 pr-12 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-inner"
        />
        <button
          type="submit"
          className="absolute right-2.5 p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
