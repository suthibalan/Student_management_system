export interface CodeFile {
  name: string;
  path: string;
  language: string;
  purpose: string;
  keyFunctions: string[];
  content: string;
}

export const PYTHON_PROJECT_FILES: CodeFile[] = [
  {
    name: "main.py",
    path: "Student_Management_System/main.py",
    language: "python",
    purpose: "Primary application controller, terminal event loop, and user navigation dispatcher.",
    keyFunctions: [
      "StudentManagementApp.__init__() - Initializes database and sets paths",
      "StudentManagementApp.run() - Main while-loop coordinating menu choices 0-21",
      "handle_add_student() - Coordinates field intake and saves new student",
      "handle_display_all() - Interactive paginated table display",
      "handle_search_by_id() / handle_search_by_name() - Fast record lookup",
      "handle_analytics_dashboard() - Comprehensive academic insights view",
      "handle_backup_database() / handle_restore_database() - Data safety management"
    ],
    content: `"""
main.py - Main Entry Point and Controller for Student Management System
========================================================================
This module serves as the primary controller and execution loop for the
Student Management System. It coordinates interactions between the user,
the menu interfaces, and the database manager.

Author: Senior Python Engineering & Mentorship Team
Language: Python 3.12+ (Compatible with Python 3.10+)
Storage: students.json (Atomic JSON Engine)
"""

import sys
import os
from typing import Optional

# Import local project modules
from database import DatabaseManager
from student import Student
from utils import (
    Colors, colorize, clear_screen, pause_for_user,
    print_success, print_error, print_warning, print_info,
    print_table, validate_student_id, validate_name, validate_department
)
from menu import (
    display_app_banner, show_main_menu,
    prompt_new_student_form, prompt_update_student_form,
    get_validated_input
)


class StudentManagementApp:
    """
    Main controller class for running the Student Management System.
    """

    def __init__(self, db_filepath: str = "students.json"):
        """Initializes the database connection and loads records."""
        script_dir = os.path.dirname(os.path.abspath(__file__))
        resolved_db = os.path.join(script_dir, db_filepath)
        backup_dir = os.path.join(script_dir, "backups")

        self.db = DatabaseManager(filepath=resolved_db, backup_dir=backup_dir)

    def run(self) -> None:
        """Runs the primary event loop."""
        while True:
            try:
                clear_screen()
                display_app_banner()
                total_count = self.db.get_total_count()
                show_main_menu(total_count)

                choice = input(f"{Colors.BOLD}{Colors.GREEN}Enter your choice (0-21):{Colors.RESET} ").strip()

                if choice == "1":
                    self.handle_add_student()
                elif choice == "2":
                    self.handle_display_all()
                elif choice == "3":
                    self.handle_search_by_id()
                elif choice == "4":
                    self.handle_search_by_name()
                elif choice == "5":
                    self.handle_update_student()
                elif choice == "6":
                    self.handle_delete_student()
                elif choice == "7":
                    self.handle_view_total_count()
                elif choice == "8":
                    self.handle_find_topper()
                elif choice == "9":
                    self.handle_find_lowest_scorer()
                elif choice == "10":
                    self.handle_generate_report_card()
                elif choice == "11":
                    self.handle_sort_by_name()
                elif choice == "12":
                    self.handle_sort_by_marks()
                elif choice == "13":
                    self.handle_sort_by_percentage()
                elif choice == "14":
                    self.handle_department_wise_view()
                elif choice == "15":
                    self.handle_grade_wise_view()
                elif choice == "16":
                    self.handle_analytics_dashboard()
                elif choice == "17":
                    self.handle_backup_database()
                elif choice == "18":
                    self.handle_restore_database()
                elif choice == "19":
                    self.handle_export_csv()
                elif choice == "20":
                    self.handle_import_json()
                elif choice == "21":
                    self.handle_admin_security()
                elif choice == "0" or choice.lower() in ["exit", "q", "quit"]:
                    self.handle_exit()
                    break
                else:
                    print_error(f"Invalid option '{choice}'. Please select a number between 0 and 21.")
                    pause_for_user()

            except (KeyboardInterrupt, EOFError):
                print("\\n")
                print_info("Interrupt detected. Returning to main menu.")
                pause_for_user()
            except Exception as unhandled_err:
                print_error(f"An unexpected error occurred: {unhandled_err}")
                pause_for_user()
`
  },
  {
    name: "student.py",
    path: "Student_Management_System/student.py",
    language: "python",
    purpose: "Object-Oriented Student Data Model, academic business logic, grade computation, and report card generator.",
    keyFunctions: [
      "Student.__init__() - Encapsulates 22 demographic & academic attributes",
      "calculate_total() - Computes aggregate sum of 5 subjects (Tamil, English, Maths, Science, Social)",
      "calculate_percentage() - Computes percentage based on 500 max marks",
      "calculate_grade() - 7-tier letter grading scale (O, A+, A, B+, B, C, F) with pass rule (>=35 in all subjects)",
      "calculate_cgpa() - Standard 10-point scale CGPA conversion",
      "generate_report_card() - Formatted ASCII printable report card with rank",
      "to_dict() / from_dict() - JSON serialization and deserialization"
    ],
    content: `"""
student.py - Student Model and Academic Logic
==============================================
This module defines the \`Student\` class which encapsulates all personal,
demographic, contact, and academic details for an individual student.
"""

from typing import Dict, Any, Tuple


class Student:
    PASS_MARK_PER_SUBJECT = 35.0
    MAX_MARKS_PER_SUBJECT = 100.0
    SUBJECT_COUNT = 5

    def __init__(
        self,
        student_id: str,
        name: str,
        age: int,
        gender: str,
        department: str,
        year: int,
        phone: str,
        email: str,
        address: str,
        dob: str,
        blood_group: str,
        parent_name: str,
        parent_phone: str,
        tamil: float = 0.0,
        english: float = 0.0,
        maths: float = 0.0,
        science: float = 0.0,
        social: float = 0.0,
        attendance: float = 100.0,
        total_marks: float = None,
        percentage: float = None,
        grade: str = None,
        cgpa: float = None
    ):
        self.student_id = str(student_id).strip().upper()
        self.name = str(name).strip().title()
        self.age = int(age)
        self.gender = str(gender).strip().capitalize()
        self.department = str(department).strip().upper()
        self.year = int(year)
        self.phone = str(phone).strip()
        self.email = str(email).strip().lower()
        self.address = str(address).strip()
        self.dob = str(dob).strip()
        self.blood_group = str(blood_group).strip().upper()
        self.parent_name = str(parent_name).strip().title()
        self.parent_phone = str(parent_phone).strip()
        
        self.tamil = float(tamil)
        self.english = float(english)
        self.maths = float(maths)
        self.science = float(science)
        self.social = float(social)
        self.attendance = float(attendance)

        if total_marks is None or percentage is None or grade is None:
            self.recalculate_academics()
        else:
            self.total_marks = float(total_marks)
            self.percentage = float(percentage)
            self.grade = str(grade)
            self.cgpa = float(cgpa) if cgpa is not None else round(self.percentage / 9.5, 2)

    def recalculate_academics(self) -> None:
        self.total_marks = self.calculate_total()
        self.percentage = self.calculate_percentage()
        self.grade = self.calculate_grade()
        self.cgpa = self.calculate_cgpa()

    def calculate_total(self) -> float:
        return round(self.tamil + self.english + self.maths + self.science + self.social, 2)

    def calculate_percentage(self) -> float:
        max_total = self.SUBJECT_COUNT * self.MAX_MARKS_PER_SUBJECT
        return round((self.total_marks / max_total) * 100, 2)

    def is_passed(self) -> bool:
        marks = [self.tamil, self.english, self.maths, self.science, self.social]
        return all(m >= self.PASS_MARK_PER_SUBJECT for m in marks)

    def calculate_grade(self) -> str:
        if not self.is_passed() or self.percentage < 35.0:
            return "F"
        pct = self.percentage
        if pct >= 90.0: return "O"
        elif pct >= 80.0: return "A+"
        elif pct >= 70.0: return "A"
        elif pct >= 60.0: return "B+"
        elif pct >= 50.0: return "B"
        else: return "C"

    def calculate_cgpa(self) -> float:
        if not self.is_passed(): return 0.0
        return min(10.0, max(0.0, round(self.percentage / 9.5, 2)))
`
  },
  {
    name: "database.py",
    path: "Student_Management_System/database.py",
    language: "python",
    purpose: "Atomic JSON file database engine, CRUD persistence, query filters, backups, and CSV export/import.",
    keyFunctions: [
      "DatabaseManager.load_database() - Reads and instantiates students from JSON",
      "DatabaseManager.save_database() - Thread-safe atomic JSON file writing",
      "add_student() / update_student() / delete_student() - Core CRUD with ID uniqueness validation",
      "find_topper() / find_lowest_scorer() - Academic rank aggregations",
      "get_department_statistics() - Mean, pass rate, highest/lowest per department",
      "get_subject_analysis() - Average, pass rate per subject",
      "backup_database() / restore_database() - Snapshot recovery engine in backups/",
      "export_to_csv() / import_from_json() - Data portability"
    ],
    content: `"""
database.py - Persistent JSON Storage and Database Management
=============================================================
This module provides the \`DatabaseManager\` class responsible for loading,
saving, querying, sorting, aggregating, backing up, and restoring student
records using JSON file storage.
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
    DEFAULT_ADMIN_HASH = hashlib.sha256("admin123".encode()).hexdigest()
    DEFAULT_SEC_QUESTION = "What is the primary programming language of this system?"
    DEFAULT_SEC_ANSWER_HASH = hashlib.sha256("python".encode()).hexdigest()

    def __init__(self, filepath: str = "students.json", backup_dir: str = "backups"):
        self.filepath = filepath
        self.backup_dir = backup_dir
        self.students: Dict[str, Student] = {}
        self.admin_config: Dict[str, str] = {
            "password_hash": self.DEFAULT_ADMIN_HASH,
            "security_question": self.DEFAULT_SEC_QUESTION,
            "security_answer_hash": self.DEFAULT_SEC_ANSWER_HASH
        }
        os.makedirs(self.backup_dir, exist_ok=True)
        self.load_database()
`
  },
  {
    name: "menu.py",
    path: "Student_Management_System/menu.py",
    language: "python",
    purpose: "Console UI components, colored banners, multi-column navigation menu, and interactive form prompts.",
    keyFunctions: [
      "display_app_banner() - ASCII header graphic",
      "show_main_menu() - Categorized 3-column feature grid with enrollment badge",
      "get_validated_input() - Interactive prompt loop with auto error feedback and cancellation",
      "prompt_new_student_form() - Step-by-step 19-field registration intake",
      "prompt_update_student_form() - Selective category field editor"
    ],
    content: `"""
menu.py - Interactive Console Menus, Prompts, and Forms
======================================================
This module encapsulates all terminal UI screens, banners, interactive
prompts, input gathering forms, and menu hierarchies for the Student
Management System.
"""
`
  },
  {
    name: "utils.py",
    path: "Student_Management_System/utils.py",
    language: "python",
    purpose: "Input validators (Regex & logic), pure standard library ANSI color codes, and paginated ASCII table formatters.",
    keyFunctions: [
      "Colors class - ANSI escape codes (Foreground, Background, Bold, Dim)",
      "validate_student_id() / validate_name() / validate_email() - Strict input validators",
      "validate_phone() - Ensures exactly 10 digits",
      "validate_age() - Range check (16-35)",
      "validate_marks() - Range check (0.0 to 100.0)",
      "print_table() - Formatted ASCII table with colorized grade badges and pagination"
    ],
    content: `"""
utils.py - Input Validators, ANSI Colors, and Table Renderers
=============================================================
This module provides utility helpers for strict field validation, error
formatting, ANSI console styling, pagination, and ASCII data tables.
"""
`
  },
  {
    name: "students.json",
    path: "Student_Management_System/students.json",
    language: "json",
    purpose: "Structured JSON database file containing schema metadata, admin auth hash, and student records.",
    keyFunctions: [
      "version - Schema version identifier",
      "admin - SHA-256 hashed admin credentials & security question",
      "students - Array of comprehensive student objects"
    ],
    content: `{\n  "version": "2.0.0",\n  "admin": { ... },\n  "students": [ ... ]\n}`
  },
  {
    name: "requirements.txt",
    path: "Student_Management_System/requirements.txt",
    language: "text",
    purpose: "Standard requirements file declaring Python 3.10+ and zero external pip dependencies.",
    keyFunctions: [
      "Documents built-in standard modules: json, os, sys, re, datetime, shutil, csv, hashlib"
    ],
    content: `# Student Management System Dependencies\n# Standard Library Only (No pip install needed)\n# Python >= 3.10`
  },
  {
    name: "README.md",
    path: "Student_Management_System/README.md",
    language: "markdown",
    purpose: "Full documentation covering architecture, features, validation rules, installation, and usage instructions.",
    keyFunctions: [
      "Project Overview & Architecture",
      "21+ Feature Index & Grading Criteria",
      "How to Run & Sample Input/Output"
    ],
    content: `# Student Management System (Python 3.12+)\n\nA complete CRUD-based Student Management System in Python...`
  }
];
