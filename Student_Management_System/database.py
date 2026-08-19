"""
database.py - Persistent JSON Storage and Database Management
=============================================================
This module provides the `DatabaseManager` class responsible for loading,
saving, querying, sorting, aggregating, backing up, and restoring student
records using JSON file storage.

Key Capabilities:
- Automatic file creation and serialization to `students.json`
- Full CRUD execution with duplicate-key protection and atomic saves
- Analytical aggregators: Toppers, Departmental groupings, Subject breakdowns, Class Ranks
- Snapshot database backup and restoration into a dedicated `backups/` directory
- CSV and JSON file import and export routines
- Admin credential security management with SHA-256 password hashing
"""

import os
import json
import csv
import shutil
import hashlib
from datetime import datetime
from typing import List, Dict, Optional, Tuple, Any

from student import Student


class DatabaseManager:
    """
    Manages all persistent operations on the Student JSON database.
    Ensures safe reading, writing, filtering, analysis, and data recovery.
    """

    DEFAULT_ADMIN_HASH = hashlib.sha256("admin123".encode()).hexdigest()
    DEFAULT_SEC_QUESTION = "What is the primary programming language of this system?"
    DEFAULT_SEC_ANSWER_HASH = hashlib.sha256("python".encode()).hexdigest()

    def __init__(self, filepath: str = "students.json", backup_dir: str = "backups"):
        """
        Initializes the DatabaseManager, establishing the database file path
        and loading existing records into memory.
        
        Args:
            filepath (str): Path to the primary JSON storage file.
            backup_dir (str): Directory where snapshot backups will be saved.
        """
        self.filepath = filepath
        self.backup_dir = backup_dir
        self.students: Dict[str, Student] = {}
        self.admin_config: Dict[str, str] = {
            "password_hash": self.DEFAULT_ADMIN_HASH,
            "security_question": self.DEFAULT_SEC_QUESTION,
            "security_answer_hash": self.DEFAULT_SEC_ANSWER_HASH
        }
        
        # Ensure backup directory exists
        if not os.path.exists(self.backup_dir):
            try:
                os.makedirs(self.backup_dir, exist_ok=True)
            except Exception:
                pass

        self.load_database()

    def load_database(self) -> None:
        """
        Reads student records and admin configuration from the JSON file.
        If the file is absent or corrupted, initializes a clean, valid structure.
        """
        if not os.path.exists(self.filepath):
            # Create a new empty database with default seed data if needed
            self.students = {}
            self.save_database()
            return

        try:
            with open(self.filepath, "r", encoding="utf-8") as f:
                payload = json.load(f)
                
                # Support both direct list schema and metadata wrapper schema
                if isinstance(payload, list):
                    raw_records = payload
                elif isinstance(payload, dict):
                    raw_records = payload.get("students", [])
                    stored_admin = payload.get("admin", {})
                    if stored_admin:
                        self.admin_config.update(stored_admin)
                else:
                    raw_records = []

                self.students = {}
                for record in raw_records:
                    if isinstance(record, dict) and "student_id" in record:
                        try:
                            student_obj = Student.from_dict(record)
                            self.students[student_obj.student_id] = student_obj
                        except Exception as parse_err:
                            print(f"[Warning] Failed to parse student record: {parse_err}")

        except (json.JSONDecodeError, IOError) as err:
            print(f"[Error] Database file read error: {err}. Preserving backup before resetting.")
            # Create emergency rescue copy before blanking
            rescue_name = f"{self.filepath}.corrupt_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            try:
                shutil.copyfile(self.filepath, rescue_name)
            except Exception:
                pass
            self.students = {}
            self.save_database()

    def save_database(self) -> bool:
        """
        Persists all in-memory student records and admin credentials to `students.json`.
        Uses atomic file writing to prevent data corruption during write operations.
        
        Returns:
            bool: True if save succeeded, False otherwise.
        """
        data_to_write = {
            "version": "2.0.0",
            "last_updated": datetime.now().isoformat(),
            "admin": self.admin_config,
            "students": [student.to_dict() for student in self.students.values()]
        }

        temp_file = f"{self.filepath}.tmp"
        try:
            with open(temp_file, "w", encoding="utf-8") as f:
                json.dump(data_to_write, f, indent=4, ensure_ascii=False)
            
            # Atomic replacement
            if os.path.exists(temp_file):
                if os.name == 'nt' and os.path.exists(self.filepath):
                    os.remove(self.filepath)
                os.rename(temp_file, self.filepath)
            return True
        except Exception as err:
            print(f"[Error] Failed to write database: {err}")
            if os.path.exists(temp_file):
                try:
                    os.remove(temp_file)
                except Exception:
                    pass
            return False

    # -------------------------------------------------------------------------
    # Core CRUD Operations
    # -------------------------------------------------------------------------

    def add_student(self, student: Student) -> Tuple[bool, str]:
        """
        Adds a new student to the database after verifying ID uniqueness.
        
        Args:
            student (Student): The student instance to insert.
            
        Returns:
            Tuple[bool, str]: (Success status, descriptive message)
        """
        if not student.student_id:
            return False, "Student ID cannot be empty."
        
        if student.student_id in self.students:
            return False, f"A student with ID '{student.student_id}' already exists in the system."
        
        self.students[student.student_id] = student
        if self.save_database():
            return True, f"Student '{student.name}' (ID: {student.student_id}) added successfully!"
        return False, "Failed to write changes to database file."

    def get_all_students(self) -> List[Student]:
        """Returns a list of all enrolled student objects."""
        return list(self.students.values())

    def get_student_by_id(self, student_id: str) -> Optional[Student]:
        """
        Fetches an individual student by exact ID match (case-insensitive).
        
        Args:
            student_id (str): Student ID to look up.
            
        Returns:
            Optional[Student]: Matching Student object or None.
        """
        normalized_id = str(student_id).strip().upper()
        return self.students.get(normalized_id)

    def search_by_name(self, query: str) -> List[Student]:
        """
        Performs a case-insensitive substring search across student names.
        
        Args:
            query (str): Name search term.
            
        Returns:
            List[Student]: List of matching students.
        """
        clean_query = str(query).strip().lower()
        if not clean_query:
            return []
        return [
            s for s in self.students.values()
            if clean_query in s.name.lower()
        ]

    def update_student(self, student_id: str, **kwargs) -> Tuple[bool, str]:
        """
        Updates fields of an existing student and saves to disk.
        
        Args:
            student_id (str): Target student ID.
            **kwargs: Key-value attributes to update.
            
        Returns:
            Tuple[bool, str]: (Success status, descriptive message)
        """
        student = self.get_student_by_id(student_id)
        if not student:
            return False, f"Student with ID '{student_id}' was not found."

        student.update_details(**kwargs)
        if self.save_database():
            return True, f"Record for '{student.name}' (ID: {student.student_id}) updated successfully."
        return False, "Failed to save updated record to database."

    def delete_student(self, student_id: str) -> Tuple[bool, str]:
        """
        Removes a student record permanently from the database.
        
        Args:
            student_id (str): Student ID to delete.
            
        Returns:
            Tuple[bool, str]: (Success status, descriptive message)
        """
        normalized_id = str(student_id).strip().upper()
        if normalized_id not in self.students:
            return False, f"Student with ID '{normalized_id}' not found."
        
        deleted_student = self.students.pop(normalized_id)
        if self.save_database():
            return True, f"Student '{deleted_student.name}' (ID: {normalized_id}) was successfully deleted."
        return False, "Failed to save database after deletion."

    def get_total_count(self) -> int:
        """Returns the total number of students currently registered."""
        return len(self.students)

    # -------------------------------------------------------------------------
    # Academic Analytics & Ranking Queries
    # -------------------------------------------------------------------------

    def find_topper(self, department: Optional[str] = None) -> Optional[Student]:
        """
        Identifies the highest scoring student (overall or filtered by department).
        
        Args:
            department (str, optional): Department filter.
            
        Returns:
            Optional[Student]: Top scoring student or None if empty.
        """
        records = self.get_all_students()
        if department:
            records = [s for s in records if s.department.upper() == department.strip().upper()]
        
        if not records:
            return None
        return max(records, key=lambda s: s.total_marks)

    def find_lowest_scorer(self, department: Optional[str] = None) -> Optional[Student]:
        """
        Identifies the student with the lowest total marks.
        
        Args:
            department (str, optional): Department filter.
            
        Returns:
            Optional[Student]: Lowest scoring student or None if empty.
        """
        records = self.get_all_students()
        if department:
            records = [s for s in records if s.department.upper() == department.strip().upper()]
        
        if not records:
            return None
        return min(records, key=lambda s: s.total_marks)

    def get_student_rank(self, student_id: str) -> Tuple[int, int]:
        """
        Calculates the class academic rank of a specific student based on Total Marks.
        
        Args:
            student_id (str): Student ID.
            
        Returns:
            Tuple[int, int]: (Student Rank, Total Students Count)
        """
        all_students = sorted(self.get_all_students(), key=lambda s: s.total_marks, reverse=True)
        total = len(all_students)
        for index, student in enumerate(all_students, start=1):
            if student.student_id == student_id.upper():
                return index, total
        return 0, total

    # -------------------------------------------------------------------------
    # Sorting & Grouping
    # -------------------------------------------------------------------------

    def sort_by_name(self, reverse: bool = False) -> List[Student]:
        """Sorts student records alphabetically by name."""
        return sorted(self.get_all_students(), key=lambda s: s.name.lower(), reverse=reverse)

    def sort_by_marks(self, reverse: bool = True) -> List[Student]:
        """Sorts student records by total marks scored."""
        return sorted(self.get_all_students(), key=lambda s: s.total_marks, reverse=reverse)

    def sort_by_percentage(self, reverse: bool = True) -> List[Student]:
        """Sorts student records by aggregate percentage."""
        return sorted(self.get_all_students(), key=lambda s: s.percentage, reverse=reverse)

    def get_department_wise(self) -> Dict[str, List[Student]]:
        """
        Groups all students by their respective academic departments.
        
        Returns:
            Dict[str, List[Student]]: Department name -> list of students.
        """
        dept_map: Dict[str, List[Student]] = {}
        for student in self.get_all_students():
            dept = student.department or "GENERAL"
            if dept not in dept_map:
                dept_map[dept] = []
            dept_map[dept].append(student)
        return dict(sorted(dept_map.items()))

    def get_grade_wise(self) -> Dict[str, List[Student]]:
        """
        Groups all students by their assigned letter grades.
        
        Returns:
            Dict[str, List[Student]]: Grade code -> list of students.
        """
        grade_order = ["O", "A+", "A", "B+", "B", "C", "F"]
        grade_map: Dict[str, List[Student]] = {g: [] for g in grade_order}
        
        for student in self.get_all_students():
            g = student.grade if student.grade in grade_map else "F"
            grade_map[g].append(student)
        return grade_map

    # -------------------------------------------------------------------------
    # Comprehensive Statistics & Subject Analysis
    # -------------------------------------------------------------------------

    def get_department_statistics(self) -> Dict[str, Dict[str, Any]]:
        """
        Computes detailed statistical breakdown for each academic department.
        
        Returns:
            Dict: Department-specific metrics (Count, Avg Marks, Pass %, Topper, Low Scorer).
        """
        dept_groups = self.get_department_wise()
        stats: Dict[str, Dict[str, Any]] = {}

        for dept, students in dept_groups.items():
            if not students:
                continue
            count = len(students)
            avg_total = sum(s.total_marks for s in students) / count
            avg_pct = sum(s.percentage for s in students) / count
            passed_count = sum(1 for s in students if s.is_passed())
            pass_percentage = (passed_count / count) * 100
            top_student = max(students, key=lambda s: s.total_marks)
            low_student = min(students, key=lambda s: s.total_marks)
            avg_attendance = sum(s.attendance for s in students) / count

            stats[dept] = {
                "count": count,
                "average_total": round(avg_total, 2),
                "average_percentage": round(avg_pct, 2),
                "passed_count": passed_count,
                "failed_count": count - passed_count,
                "pass_percentage": round(pass_percentage, 2),
                "topper": f"{top_student.name} ({top_student.total_marks} marks)",
                "lowest": f"{low_student.name} ({low_student.total_marks} marks)",
                "average_attendance": round(avg_attendance, 2)
            }
        return stats

    def get_subject_analysis(self) -> Dict[str, Dict[str, Any]]:
        """
        Calculates performance analytics for each of the five core subjects.
        
        Returns:
            Dict: Subject name -> (Average, Highest, Lowest, Pass Count, Pass Rate).
        """
        all_students = self.get_all_students()
        total_count = len(all_students)
        if total_count == 0:
            return {}

        subjects = ["tamil", "english", "maths", "science", "social"]
        display_names = {
            "tamil": "Tamil",
            "english": "English",
            "maths": "Mathematics",
            "science": "Science",
            "social": "Social Science"
        }

        analysis = {}
        for sub in subjects:
            scores = [getattr(s, sub) for s in all_students]
            avg_score = sum(scores) / total_count
            high_score = max(scores)
            low_score = min(scores)
            passed = sum(1 for score in scores if score >= Student.PASS_MARK_PER_SUBJECT)
            pass_rate = (passed / total_count) * 100

            analysis[display_names[sub]] = {
                "average": round(avg_score, 2),
                "highest": high_score,
                "lowest": low_score,
                "passed": passed,
                "failed": total_count - passed,
                "pass_rate": round(pass_rate, 2)
            }
        return analysis

    # -------------------------------------------------------------------------
    # Backup & Restore
    # -------------------------------------------------------------------------

    def backup_database(self) -> Tuple[bool, str]:
        """
        Creates an instant timestamped backup copy of `students.json` in `backups/`.
        
        Returns:
            Tuple[bool, str]: (Success status, Backup file path or error message)
        """
        if not os.path.exists(self.filepath):
            self.save_database()

        os.makedirs(self.backup_dir, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_filename = f"students_backup_{timestamp}.json"
        target_path = os.path.join(self.backup_dir, backup_filename)

        try:
            shutil.copyfile(self.filepath, target_path)
            return True, target_path
        except Exception as err:
            return False, f"Backup creation failed: {err}"

    def list_backups(self) -> List[str]:
        """
        Retrieves a sorted list of available backup files in the backup directory.
        
        Returns:
            List[str]: List of backup file paths ordered newest first.
        """
        if not os.path.exists(self.backup_dir):
            return []
        
        files = [
            os.path.join(self.backup_dir, f)
            for f in os.listdir(self.backup_dir)
            if f.startswith("students_backup_") and f.endswith(".json")
        ]
        return sorted(files, reverse=True)

    def restore_database(self, backup_filepath: str) -> Tuple[bool, str]:
        """
        Restores database state from a specified backup JSON file.
        
        Args:
            backup_filepath (str): Absolute or relative path to backup JSON.
            
        Returns:
            Tuple[bool, str]: (Success status, descriptive message)
        """
        if not os.path.exists(backup_filepath):
            return False, f"Selected backup file '{backup_filepath}' does not exist."

        # Take a safety pre-restore backup first
        self.backup_database()

        try:
            shutil.copyfile(backup_filepath, self.filepath)
            self.load_database()
            return True, f"Database restored successfully from '{os.path.basename(backup_filepath)}'."
        except Exception as err:
            return False, f"Database restoration failed: {err}"

    # -------------------------------------------------------------------------
    # Import & Export
    # -------------------------------------------------------------------------

    def export_to_csv(self, export_path: str = "students_export.csv") -> Tuple[bool, str]:
        """
        Exports all student records into a comma-separated values (CSV) spreadsheet.
        
        Args:
            export_path (str): Destination CSV file path.
            
        Returns:
            Tuple[bool, str]: (Success status, destination path or error message)
        """
        all_students = self.get_all_students()
        if not all_students:
            return False, "No student records available to export."

        headers = [
            "Student ID", "Name", "Age", "Gender", "Department", "Year",
            "Phone", "Email", "Address", "DOB", "Blood Group",
            "Parent Name", "Parent Phone",
            "Tamil", "English", "Maths", "Science", "Social",
            "Total Marks", "Percentage", "Grade", "CGPA", "Attendance"
        ]

        try:
            with open(export_path, "w", newline="", encoding="utf-8") as csvfile:
                writer = csv.writer(csvfile)
                writer.writerow(headers)
                for s in all_students:
                    writer.writerow([
                        s.student_id, s.name, s.age, s.gender, s.department, s.year,
                        s.phone, s.email, s.address, s.dob, s.blood_group,
                        s.parent_name, s.parent_phone,
                        s.tamil, s.english, s.maths, s.science, s.social,
                        s.total_marks, s.percentage, s.grade, s.cgpa, s.attendance
                    ])
            return True, export_path
        except Exception as err:
            return False, f"Failed to export CSV: {err}"

    def import_from_json(self, import_filepath: str) -> Tuple[int, int, str]:
        """
        Imports student records from an external JSON file.
        
        Args:
            import_filepath (str): Path to external JSON file.
            
        Returns:
            Tuple[int, int, str]: (Imported count, Skipped duplicate count, message)
        """
        if not os.path.exists(import_filepath):
            return 0, 0, f"Import file '{import_filepath}' not found."

        try:
            with open(import_filepath, "r", encoding="utf-8") as f:
                payload = json.load(f)

            records = payload.get("students", []) if isinstance(payload, dict) else payload
            if not isinstance(records, list):
                return 0, 0, "Invalid JSON structure. Expected a list of student records."

            added_count = 0
            skipped_count = 0

            for rec in records:
                if not isinstance(rec, dict) or "student_id" not in rec:
                    skipped_count += 1
                    continue

                sid = str(rec["student_id"]).strip().upper()
                if sid in self.students:
                    skipped_count += 1
                    continue

                try:
                    student_obj = Student.from_dict(rec)
                    self.students[sid] = student_obj
                    added_count += 1
                except Exception:
                    skipped_count += 1

            self.save_database()
            return added_count, skipped_count, f"Import complete: {added_count} added, {skipped_count} skipped/duplicates."
        except Exception as err:
            return 0, 0, f"JSON import failed: {err}"

    # -------------------------------------------------------------------------
    # Admin Security & Password Management
    # -------------------------------------------------------------------------

    def verify_admin_password(self, password_input: str) -> bool:
        """Verifies if the provided plain password matches stored SHA-256 hash."""
        hashed_input = hashlib.sha256(str(password_input).strip().encode()).hexdigest()
        return hashed_input == self.admin_config.get("password_hash")

    def change_admin_password(self, old_password: str, new_password: str) -> Tuple[bool, str]:
        """Changes the admin password after validating current password."""
        if not self.verify_admin_password(old_password):
            return False, "Current admin password verification failed."
        
        if len(new_password.strip()) < 4:
            return False, "New password must be at least 4 characters long."

        self.admin_config["password_hash"] = hashlib.sha256(new_password.strip().encode()).hexdigest()
        self.save_database()
        return True, "Admin password updated successfully."

    def reset_password_via_security_question(self, answer_input: str, new_password: str) -> Tuple[bool, str]:
        """Resets the admin password if the security question answer matches."""
        hashed_ans = hashlib.sha256(str(answer_input).strip().lower().encode()).hexdigest()
        if hashed_ans != self.admin_config.get("security_answer_hash"):
            return False, "Incorrect answer to the security question."

        if len(new_password.strip()) < 4:
            return False, "New password must be at least 4 characters long."

        self.admin_config["password_hash"] = hashlib.sha256(new_password.strip().encode()).hexdigest()
        self.save_database()
        return True, "Password has been successfully reset!"
