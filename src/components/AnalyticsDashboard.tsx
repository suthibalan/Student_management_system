import React, { useMemo } from 'react';
import {
  Users,
  Trophy,
  TrendingUp,
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Percent,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { StudentData } from '../types';
import { getGradeColor, PASS_MARK } from '../utils/academicCalculations';

interface AnalyticsDashboardProps {
  students: StudentData[];
  onViewReportCard: (student: StudentData) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  students,
  onViewReportCard,
}) => {
  const totalCount = students.length;

  // Cohort calculations
  const metrics = useMemo(() => {
    if (totalCount === 0) {
      return {
        avgTotal: 0,
        avgPct: 0,
        passRate: 0,
        avgAttendance: 0,
        topper: null,
        lowest: null,
      };
    }

    const totalMarksSum = students.reduce((acc, s) => acc + s.total_marks, 0);
    const avgTotal = totalMarksSum / totalCount;
    const avgPct = (avgTotal / 500) * 100;
    const passedCount = students.filter((s) => s.grade !== 'F').length;
    const passRate = (passedCount / totalCount) * 100;
    const avgAttendance = students.reduce((acc, s) => acc + s.attendance, 0) / totalCount;

    const sortedByMarks = [...students].sort((a, b) => b.total_marks - a.total_marks);
    const topper = sortedByMarks[0];
    const lowest = sortedByMarks[sortedByMarks.length - 1];

    return {
      avgTotal: Number(avgTotal.toFixed(1)),
      avgPct: Number(avgPct.toFixed(1)),
      passRate: Number(passRate.toFixed(1)),
      avgAttendance: Number(avgAttendance.toFixed(1)),
      topper,
      lowest,
    };
  }, [students, totalCount]);

  // Subject statistics
  const subjectStats = useMemo(() => {
    if (totalCount === 0) return [];
    const subjects = [
      { key: 'tamil', name: 'Tamil', icon: '📖' },
      { key: 'english', name: 'English', icon: '✍️' },
      { key: 'maths', name: 'Mathematics', icon: '📐' },
      { key: 'science', name: 'Science', icon: '🔬' },
      { key: 'social', name: 'Social Science', icon: '🌍' },
    ];

    return subjects.map((sub) => {
      const scores = students.map((s) => Number(s[sub.key as keyof StudentData]) || 0);
      const avg = scores.reduce((a, b) => a + b, 0) / totalCount;
      const high = Math.max(...scores);
      const low = Math.min(...scores);
      const passed = scores.filter((score) => score >= PASS_MARK).length;
      const passRate = (passed / totalCount) * 100;

      return {
        ...sub,
        avg: Number(avg.toFixed(1)),
        high,
        low,
        passRate: Number(passRate.toFixed(1)),
        passed,
      };
    });
  }, [students, totalCount]);

  // Department statistics
  const departmentStats = useMemo(() => {
    const map = new Map<string, StudentData[]>();
    students.forEach((s) => {
      const dept = s.department || 'GENERAL';
      if (!map.has(dept)) map.set(dept, []);
      map.get(dept)!.push(s);
    });

    const result = [];
    for (const [dept, list] of map.entries()) {
      const count = list.length;
      const avgTotal = list.reduce((a, b) => a + b.total_marks, 0) / count;
      const avgPct = (avgTotal / 500) * 100;
      const passed = list.filter((s) => s.grade !== 'F').length;
      const passRate = (passed / count) * 100;
      const topStudent = [...list].sort((a, b) => b.total_marks - a.total_marks)[0];
      const avgAtt = list.reduce((a, b) => a + b.attendance, 0) / count;

      result.push({
        dept,
        count,
        avgTotal: Number(avgTotal.toFixed(1)),
        avgPct: Number(avgPct.toFixed(1)),
        passRate: Number(passRate.toFixed(1)),
        avgAtt: Number(avgAtt.toFixed(1)),
        topper: topStudent,
      });
    }

    return result.sort((a, b) => b.avgTotal - a.avgTotal);
  }, [students]);

  // Grade Distribution
  const gradeDistribution = useMemo(() => {
    const grades = ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'];
    const counts: Record<string, number> = { O: 0, 'A+': 0, A: 0, 'B+': 0, B: 0, C: 0, F: 0 };
    students.forEach((s) => {
      if (counts[s.grade] !== undefined) {
        counts[s.grade]++;
      } else {
        counts['F']++;
      }
    });

    return grades.map((g) => ({
      grade: g,
      count: counts[g],
      percentage: totalCount > 0 ? Number(((counts[g] / totalCount) * 100).toFixed(1)) : 0,
    }));
  }, [students, totalCount]);

  // Low attendance warning list
  const lowAttendanceStudents = useMemo(() => {
    return students.filter((s) => s.attendance < 75.0);
  }, [students]);

  return (
    <div className="space-y-8">
      {/* 1. Key Performance Indicators (KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Enrollment */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Enrolled</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {totalCount}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Active student records</p>
          </div>
        </div>

        {/* Cohort Average */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Cohort Average</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.avgPct}%
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{metrics.avgTotal} / 500 average marks</p>
          </div>
        </div>

        {/* Pass Percentage */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Pass Rate</span>
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.passRate}%
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Scored ≥ 35 in all 5 subjects</p>
          </div>
        </div>

        {/* Attendance Average */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Avg Attendance</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <Percent className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.avgAttendance}%
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Minimum 75% required</p>
          </div>
        </div>
      </div>

      {/* 2. Spotlight: Topper & Lowest Scorer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Topper Spotlight Card */}
        {metrics.topper && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white p-6 shadow-xl shadow-emerald-950/20">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white mb-3">
                  <Trophy className="h-3.5 w-3.5 text-yellow-300" />
                  Academic Rank #1 • Class Topper
                </span>
                <h3 className="text-2xl font-black">{metrics.topper.name}</h3>
                <p className="text-xs text-emerald-100 mt-0.5">
                  {metrics.topper.department} • Year {metrics.topper.year} (ID: {metrics.topper.student_id})
                </p>
              </div>

              <div className="text-right">
                <div className="text-3xl font-black text-white">
                  {metrics.topper.total_marks}
                  <span className="text-sm font-normal text-emerald-200"> / 500</span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-200">
                  {metrics.topper.percentage}% (Grade {metrics.topper.grade})
                </span>
              </div>
            </div>

            {/* Subject Breakdown Pills */}
            <div className="grid grid-cols-5 gap-2 mt-5 pt-4 border-t border-white/15 text-center text-xs">
              <div className="bg-white/10 rounded-lg p-1.5">
                <span className="text-[10px] text-emerald-200 block">Tamil</span>
                <span className="font-bold">{metrics.topper.tamil}</span>
              </div>
              <div className="bg-white/10 rounded-lg p-1.5">
                <span className="text-[10px] text-emerald-200 block">English</span>
                <span className="font-bold">{metrics.topper.english}</span>
              </div>
              <div className="bg-white/10 rounded-lg p-1.5">
                <span className="text-[10px] text-emerald-200 block">Maths</span>
                <span className="font-bold">{metrics.topper.maths}</span>
              </div>
              <div className="bg-white/10 rounded-lg p-1.5">
                <span className="text-[10px] text-emerald-200 block">Science</span>
                <span className="font-bold">{metrics.topper.science}</span>
              </div>
              <div className="bg-white/10 rounded-lg p-1.5">
                <span className="text-[10px] text-emerald-200 block">Social</span>
                <span className="font-bold">{metrics.topper.social}</span>
              </div>
            </div>

            <button
              onClick={() => onViewReportCard(metrics.topper!)}
              className="mt-4 w-full py-2 bg-white text-emerald-900 rounded-xl text-xs font-bold hover:bg-emerald-50 transition flex items-center justify-center gap-1.5 shadow"
            >
              <span>View Topper's Official Report Card</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Lowest Scorer Card (Remedial Focus) */}
        {metrics.lowest && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 mb-3">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Lowest Scorer • Academic Support Needed
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {metrics.lowest.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {metrics.lowest.department} • Year {metrics.lowest.year} (ID: {metrics.lowest.student_id})
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {metrics.lowest.total_marks}
                    <span className="text-xs font-normal text-slate-400"> / 500</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {metrics.lowest.percentage}% (Grade {metrics.lowest.grade})
                  </span>
                </div>
              </div>

              {/* Subject Breakdown */}
              <div className="grid grid-cols-5 gap-2 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-1.5">
                  <span className="text-[10px] text-slate-400 block">Tamil</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{metrics.lowest.tamil}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-1.5">
                  <span className="text-[10px] text-slate-400 block">English</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{metrics.lowest.english}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-1.5">
                  <span className="text-[10px] text-slate-400 block">Maths</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{metrics.lowest.maths}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-1.5">
                  <span className="text-[10px] text-slate-400 block">Science</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{metrics.lowest.science}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-1.5">
                  <span className="text-[10px] text-slate-400 block">Social</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{metrics.lowest.social}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onViewReportCard(metrics.lowest!)}
              className="mt-4 w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-750 transition flex items-center justify-center gap-1.5"
            >
              <span>View Report Card</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Subject-wise Analysis */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Subject Performance Analysis (5 Core Subjects)
          </h3>
          <p className="text-xs text-slate-500">
            Average scores, highest/lowest marks, and pass rate across all registered students.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2">
          {subjectStats.map((sub) => (
            <div
              key={sub.key}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span>{sub.icon}</span> {sub.name}
                </span>
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                  {sub.avg} avg
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all"
                  style={{ width: `${sub.avg}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <span>High: <strong className="text-slate-800 dark:text-slate-200">{sub.high}</strong></span>
                <span>Low: <strong className="text-slate-800 dark:text-slate-200">{sub.low}</strong></span>
                <span>Pass: <strong className="text-emerald-600">{sub.passRate}%</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Grade Distribution & Department Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grade Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Grade Distribution
          </h3>
          <div className="space-y-3">
            {gradeDistribution.map((g) => {
              const badge = getGradeColor(g.grade);
              return (
                <div key={g.grade} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 w-28">
                    <span
                      className={`inline-flex items-center justify-center h-6 w-8 rounded font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      {g.grade}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                      {g.count} {g.count === 1 ? 'student' : 'students'}
                    </span>
                  </div>

                  <div className="flex-1 mx-3 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-slate-600 dark:bg-slate-400 h-full rounded-full"
                      style={{ width: `${g.percentage}%` }}
                    />
                  </div>

                  <span className="text-slate-400 font-semibold w-10 text-right">
                    {g.percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Performance Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Department Performance Breakdown
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3 text-center">Enrolled</th>
                  <th className="py-2.5 px-3 text-right">Avg Total</th>
                  <th className="py-2.5 px-3 text-right">Avg %</th>
                  <th className="py-2.5 px-3 text-right">Pass %</th>
                  <th className="py-2.5 px-3 text-right">Topper</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {departmentStats.map((dept) => (
                  <tr key={dept.dept} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                      {dept.dept}
                    </td>
                    <td className="py-2.5 px-3 text-center font-medium">{dept.count}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{dept.avgTotal}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{dept.avgPct}%</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-600">
                      {dept.passRate}%
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-500">
                      {dept.topper ? dept.topper.name.split(' ')[0] : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 5. Low Attendance Alerts */}
      {lowAttendanceStudents.length > 0 && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>Attendance Alert: {lowAttendanceStudents.length} Student(s) with &lt; 75% Attendance</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
            {lowAttendanceStudents.map((s) => (
              <div
                key={s.student_id}
                className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs space-y-1"
              >
                <div className="font-bold text-slate-900 dark:text-white">{s.name} ({s.student_id})</div>
                <div className="text-rose-600 dark:text-rose-400 font-semibold">
                  Attendance: {s.attendance}%
                </div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Parent: {s.parent_name} ({s.parent_phone})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
