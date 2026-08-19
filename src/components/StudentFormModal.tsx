import React, { useState, useEffect } from 'react';
import { X, Save, AlertTriangle, Calculator, Sparkles } from 'lucide-react';
import { StudentData } from '../types';
import { computeAcademics, getGradeLabel } from '../utils/academicCalculations';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: StudentData) => void;
  initialData?: StudentData | null;
  existingIds: string[];
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  existingIds,
}) => {
  const isEditing = Boolean(initialData);

  const [formData, setFormData] = useState<Partial<StudentData>>({
    student_id: '',
    name: '',
    age: 18,
    gender: 'Male',
    department: 'CSE',
    year: 1,
    phone: '',
    email: '',
    address: '',
    dob: '2005-01-01',
    blood_group: 'O+',
    parent_name: '',
    parent_phone: '',
    tamil: 0,
    english: 0,
    maths: 0,
    science: 0,
    social: 0,
    attendance: 100,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        student_id: '',
        name: '',
        age: 18,
        gender: 'Male',
        department: 'CSE',
        year: 1,
        phone: '',
        email: '',
        address: '',
        dob: '2005-01-01',
        blood_group: 'O+',
        parent_name: '',
        parent_phone: '',
        tamil: 75,
        english: 80,
        maths: 85,
        science: 80,
        social: 75,
        attendance: 95,
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Real-time academic computation preview
  const liveAcademics = computeAcademics(
    Number(formData.tamil) || 0,
    Number(formData.english) || 0,
    Number(formData.maths) || 0,
    Number(formData.science) || 0,
    Number(formData.social) || 0
  );

  const handleChange = (field: keyof StudentData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // ID validation
    const sid = (formData.student_id || '').trim().toUpperCase();
    if (!sid) {
      newErrors.student_id = 'Student ID is required.';
    } else if (!/^[A-Z0-9_-]{2,15}$/.test(sid)) {
      newErrors.student_id = 'ID must be 2-15 alphanumeric characters.';
    } else if (!isEditing && existingIds.includes(sid)) {
      newErrors.student_id = `Student ID '${sid}' already exists.`;
    }

    // Name validation
    const name = (formData.name || '').trim();
    if (!name) {
      newErrors.name = 'Full Name is required.';
    } else if (name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    }

    // Age validation (16-35)
    const age = Number(formData.age);
    if (isNaN(age) || age < 16 || age > 35) {
      newErrors.age = 'Age must be between 16 and 35.';
    }

    // Phone validation (10 digits)
    const phoneClean = (formData.phone || '').replace(/[\s\-]/g, '');
    if (!/^\d{10}$/.test(phoneClean)) {
      newErrors.phone = 'Phone number must be exactly 10 digits.';
    }

    // Parent Phone
    const parentPhoneClean = (formData.parent_phone || '').replace(/[\s\-]/g, '');
    if (!/^\d{10}$/.test(parentPhoneClean)) {
      newErrors.parent_phone = 'Parent phone must be exactly 10 digits.';
    }

    // Email validation
    const email = (formData.email || '').trim();
    if (!/^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address.';
    }

    // Subject marks validation (0-100)
    ['tamil', 'english', 'maths', 'science', 'social'].forEach((sub) => {
      const val = Number(formData[sub as keyof StudentData]);
      if (isNaN(val) || val < 0 || val > 100) {
        newErrors[sub] = 'Marks must be between 0 and 100.';
      }
    });

    // Attendance validation (0-100)
    const att = Number(formData.attendance);
    if (isNaN(att) || att < 0 || att > 100) {
      newErrors.attendance = 'Attendance must be between 0 and 100%.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const fullStudent: StudentData = {
      student_id: (formData.student_id || '').trim().toUpperCase(),
      name: (formData.name || '').trim(),
      age: Number(formData.age),
      gender: formData.gender || 'Male',
      department: (formData.department || 'CSE').trim().toUpperCase(),
      year: Number(formData.year) || 1,
      phone: (formData.phone || '').trim(),
      email: (formData.email || '').trim().toLowerCase(),
      address: (formData.address || '').trim() || 'Not Provided',
      dob: formData.dob || '2005-01-01',
      blood_group: (formData.blood_group || 'O+').trim().toUpperCase(),
      parent_name: (formData.parent_name || '').trim() || 'Guardian',
      parent_phone: (formData.parent_phone || '').trim(),
      tamil: Number(formData.tamil) || 0,
      english: Number(formData.english) || 0,
      maths: Number(formData.maths) || 0,
      science: Number(formData.science) || 0,
      social: Number(formData.social) || 0,
      attendance: Number(formData.attendance) || 100,
      total_marks: liveAcademics.total_marks,
      percentage: liveAcademics.percentage,
      grade: liveAcademics.grade,
      cgpa: liveAcademics.cgpa,
    };

    onSave(fullStudent);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden transition-all my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {isEditing ? `Edit Student: ${formData.name || ''}` : 'Add New Student Record'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete student intake with 22 attributes and instant academic grade computation.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
          {/* Section 1: Core Identification & Demographics */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3">
              1. Personal & Demographic Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* Student ID */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.student_id || ''}
                  onChange={(e) => handleChange('student_id', e.target.value.toUpperCase())}
                  disabled={isEditing}
                  placeholder="e.g. STU101"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.student_id ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.student_id && <p className="text-rose-500 text-xs mt-1">{errors.student_id}</p>}
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.name ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.name && <p className="text-rose-500 text-xs mt-1">{errors.name}</p>}
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Age (16–35) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="16"
                  max="35"
                  value={formData.age ?? 18}
                  onChange={(e) => handleChange('age', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.age ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.age && <p className="text-rose-500 text-xs mt-1">{errors.age}</p>}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Gender
                </label>
                <select
                  value={formData.gender || 'Male'}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dob || '2005-01-01'}
                  onChange={(e) => handleChange('dob', e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                </input>
              </div>

              {/* Blood Group */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Blood Group
                </label>
                <select
                  value={formData.blood_group || 'O+'}
                  onChange={(e) => handleChange('blood_group', e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Academic Program & Cohort */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3">
              2. Academic Branch & Attendance
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Department
                </label>
                <select
                  value={formData.department || 'CSE'}
                  onChange={(e) => handleChange('department', e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="CSE">CSE (Computer Science)</option>
                  <option value="ECE">ECE (Electronics & Comm)</option>
                  <option value="MECH">MECH (Mechanical)</option>
                  <option value="CIVIL">CIVIL (Civil Engg)</option>
                  <option value="IT">IT (Information Tech)</option>
                  <option value="AI&DS">AI & Data Science</option>
                  <option value="EEE">EEE (Electrical)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Academic Year (1–4)
                </label>
                <select
                  value={formData.year || 1}
                  onChange={(e) => handleChange('year', parseInt(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Attendance % (0–100)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  value={formData.attendance ?? 100}
                  onChange={(e) => handleChange('attendance', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.attendance ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.attendance && <p className="text-rose-500 text-xs mt-1">{errors.attendance}</p>}
              </div>
            </div>
          </div>

          {/* Section 3: Contact & Parent Information */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3">
              3. Contact & Guardian Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student Phone (10 Digits) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={formData.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="9876543210"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.phone ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.phone && <p className="text-rose-500 text-xs mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="name@univ.edu"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.email ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Parent / Guardian Name
                </label>
                <input
                  type="text"
                  value={formData.parent_name || ''}
                  onChange={(e) => handleChange('parent_name', e.target.value)}
                  placeholder="Parent Name"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Parent Phone (10 Digits)
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={formData.parent_phone || ''}
                  onChange={(e) => handleChange('parent_phone', e.target.value)}
                  placeholder="9876500001"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.parent_phone ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
                {errors.parent_phone && <p className="text-rose-500 text-xs mt-1">{errors.parent_phone}</p>}
              </div>

              <div className="col-span-1 sm:col-span-2 md:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Street, City, State"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Academic Marks in 5 Subjects */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                4. Academic Subject Marks (0.0 to 100.0)
              </h4>
              <span className="text-[11px] text-slate-400 font-medium">Pass mark: 35 per subject</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {['tamil', 'english', 'maths', 'science', 'social'].map((sub) => {
                const label = sub.charAt(0).toUpperCase() + sub.slice(1);
                return (
                  <div key={sub}>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {label}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="100"
                      value={formData[sub as keyof StudentData] ?? 0}
                      onChange={(e) => handleChange(sub as keyof StudentData, parseFloat(e.target.value) || 0)}
                      className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                        errors[sub] ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                      }`}
                    />
                    {errors[sub] && <p className="text-rose-500 text-[10px] mt-1">{errors[sub]}</p>}
                  </div>
                );
              })}
            </div>

            {/* Live Computed Academic Summary Banner */}
            <div className="mt-4 p-3.5 rounded-xl bg-slate-900 text-white border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-emerald-400" />
                <span className="font-semibold">Live Computed Academics:</span>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <span>
                  Total: <strong className="text-emerald-400">{liveAcademics.total_marks} / 500</strong>
                </span>
                <span>
                  Percentage: <strong className="text-emerald-400">{liveAcademics.percentage}%</strong>
                </span>
                <span>
                  Grade: <strong className="text-amber-400">{liveAcademics.grade}</strong> ({getGradeLabel(liveAcademics.grade)})
                </span>
                <span>
                  CGPA: <strong className="text-emerald-400">{liveAcademics.cgpa}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 shadow-md hover:shadow-emerald-500/25 transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isEditing ? 'Update Student Record' : 'Save New Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
