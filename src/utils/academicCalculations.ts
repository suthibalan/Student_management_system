import { StudentData } from '../types';

export const PASS_MARK = 35.0;
export const MAX_MARKS_PER_SUB = 100.0;
export const SUBJECT_COUNT = 5;

export function computeAcademics(
  tamil: number,
  english: number,
  maths: number,
  science: number,
  social: number
): { total_marks: number; percentage: number; grade: string; cgpa: number; is_passed: boolean } {
  const t = Number(tamil) || 0;
  const e = Number(english) || 0;
  const m = Number(maths) || 0;
  const sc = Number(science) || 0;
  const so = Number(social) || 0;

  const total_marks = Number((t + e + m + sc + so).toFixed(2));
  const percentage = Number(((total_marks / (SUBJECT_COUNT * MAX_MARKS_PER_SUB)) * 100).toFixed(2));
  
  const is_passed = t >= PASS_MARK && e >= PASS_MARK && m >= PASS_MARK && sc >= PASS_MARK && so >= PASS_MARK;

  let grade = 'F';
  if (is_passed && percentage >= 35.0) {
    if (percentage >= 90.0) grade = 'O';
    else if (percentage >= 80.0) grade = 'A+';
    else if (percentage >= 70.0) grade = 'A';
    else if (percentage >= 60.0) grade = 'B+';
    else if (percentage >= 50.0) grade = 'B';
    else grade = 'C';
  }

  let cgpa = 0.0;
  if (is_passed) {
    cgpa = Number(Math.min(10.0, Math.max(0.0, percentage / 9.5)).toFixed(2));
  }

  return { total_marks, percentage, grade, cgpa, is_passed };
}

export function getGradeLabel(grade: string): string {
  switch (grade) {
    case 'O': return 'Outstanding (Distinction)';
    case 'A+': return 'Excellent (First Class)';
    case 'A': return 'Very Good (First Class)';
    case 'B+': return 'Good (Second Class)';
    case 'B': return 'Average (Second Class)';
    case 'C': return 'Pass Threshold';
    case 'F': return 'Fail / Arrears Pending';
    default: return 'Pending';
  }
}

export function getGradeColor(grade: string): { bg: string; text: string; border: string } {
  switch (grade) {
    case 'O':
    case 'A+':
      return { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' };
    case 'A':
    case 'B+':
      return { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' };
    case 'B':
    case 'C':
      return { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' };
    case 'F':
    default:
      return { bg: 'bg-rose-50 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-400', border: 'border-rose-200 dark:border-rose-800' };
  }
}
