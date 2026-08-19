export interface StudentData {
  student_id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | string;
  department: string;
  year: number;
  phone: string;
  email: string;
  address: string;
  dob: string;
  blood_group: string;
  parent_name: string;
  parent_phone: string;
  tamil: number;
  english: number;
  maths: number;
  science: number;
  social: number;
  attendance: number;
  total_marks: number;
  percentage: number;
  grade: string;
  cgpa: number;
}

export type ActiveTab = 'dashboard' | 'directory' | 'analytics' | 'terminal' | 'code' | 'guide';

export interface SubjectStats {
  average: number;
  highest: number;
  lowest: number;
  passed: number;
  failed: number;
  pass_rate: number;
}

export interface DepartmentStats {
  count: number;
  average_total: number;
  average_percentage: number;
  passed_count: number;
  failed_count: number;
  pass_percentage: number;
  topper: string;
  lowest: string;
  average_attendance: number;
}

export interface BackupSnapshot {
  id: string;
  timestamp: string;
  studentCount: number;
  data: StudentData[];
}
