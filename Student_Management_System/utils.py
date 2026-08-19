"""
utils.py - Input Validators, ANSI Colors, and Table Renderers
=============================================================
This module provides utility helpers for strict field validation, error
formatting, ANSI console styling, pagination, and ASCII data tables.

Key Capabilities:
- Regex and boundary validators for ID, Email, Phone, Age, Marks, DOB, Blood Group
- ANSI color escape sequences for crisp, colored terminal output without external packages
- Dynamic ASCII table formatting with pagination
- Clean terminal prompt abstractions with graceful cancellation
"""

import os
import re
import sys
from datetime import datetime
from typing import List, Tuple, Optional, Any


# =============================================================================
# ANSI Console Styling & Color Constants (Pure Standard Library)
# =============================================================================

class Colors:
    """Standard ANSI escape codes for cross-platform colored terminal UX."""
    RESET = "\033[0m"
    BOLD = "\033[1m"
    DIM = "\033[2m"
    UNDERLINE = "\033[4m"

    # Foreground Colors
    RED = "\033[91m"
    GREEN = "\033[92m"
    YELLOW = "\033[93m"
    BLUE = "\033[94m"
    MAGENTA = "\033[95m"
    CYAN = "\033[96m"
    WHITE = "\033[97m"

    # Backgrounds
    BG_BLUE = "\033[44m"
    BG_CYAN = "\033[46m"
    BG_MAGENTA = "\033[45m"


def colorize(text: str, color_code: str) -> str:
    """Wraps text in ANSI color escape sequence."""
    return f"{color_code}{text}{Colors.RESET}"


def print_success(message: str) -> None:
    """Prints a green checkmark success message."""
    print(f"\n{Colors.GREEN}{Colors.BOLD}✔ SUCCESS:{Colors.RESET} {Colors.GREEN}{message}{Colors.RESET}")


def print_error(message: str) -> None:
    """Prints a red error warning message."""
    print(f"\n{Colors.RED}{Colors.BOLD}✖ ERROR:{Colors.RESET} {Colors.RED}{message}{Colors.RESET}")


def print_warning(message: str) -> None:
    """Prints a yellow alert warning message."""
    print(f"\n{Colors.YELLOW}{Colors.BOLD}⚠ WARNING:{Colors.RESET} {Colors.YELLOW}{message}{Colors.RESET}")


def print_info(message: str) -> None:
    """Prints a cyan informational status note."""
    print(f"{Colors.CYAN}ℹ INFO:{Colors.RESET} {message}")


def clear_screen() -> None:
    """Clears the terminal console buffer across Windows and Unix platforms."""
    os.system("cls" if os.name == "nt" else "clear")


def pause_for_user(prompt: str = "Press [ENTER] to return to menu...") -> None:
    """Pauses terminal execution until the user presses Enter."""
    try:
        input(f"\n{Colors.DIM}{prompt}{Colors.RESET}")
    except (KeyboardInterrupt, EOFError):
        pass


# =============================================================================
# Validation Routines
# =============================================================================

def validate_student_id(sid_str: str) -> Tuple[bool, str, str]:
    """
    Validates a student identification code.
    Rules: Non-empty, 2-15 alphanumeric characters.
    """
    clean = str(sid_str).strip().upper()
    if not clean:
        return False, "", "Student ID cannot be blank."
    if not re.match(r"^[A-Z0-9_-]{2,15}$", clean):
        return False, "", "Student ID must be 2-15 characters (letters, numbers, hyphens)."
    return True, clean, ""


def validate_name(name_str: str, field_label: str = "Name") -> Tuple[bool, str, str]:
    """
    Validates student or parent personal names.
    Rules: Non-empty, contains only letters, spaces, dots, and hyphens.
    """
    clean = str(name_str).strip()
    if not clean:
        return False, "", f"{field_label} cannot be empty."
    if len(clean) < 2:
        return False, "", f"{field_label} must be at least 2 characters long."
    if not re.match(r"^[A-Za-z\s\.\-']+$", clean):
        return False, "", f"{field_label} must contain only alphabets and standard name punctuation."
    return True, clean.title(), ""


def validate_age(age_str: str) -> Tuple[bool, int, str]:
    """
    Validates student age.
    Rules: Integer between 16 and 35 inclusive.
    """
    clean = str(age_str).strip()
    if not clean.isdigit():
        return False, 0, "Age must be a positive whole number."
    age_val = int(clean)
    if age_val < 16 or age_val > 35:
        return False, age_val, "Age must be between 16 and 35 years."
    return True, age_val, ""


def validate_gender(gender_str: str) -> Tuple[bool, str, str]:
    """
    Validates gender choice.
    Options: Male (M), Female (F), Other (O).
    """
    clean = str(gender_str).strip().lower()
    mapping = {
        "m": "Male", "male": "Male",
        "f": "Female", "female": "Female",
        "o": "Other", "other": "Other"
    }
    if clean not in mapping:
        return False, "", "Gender must be 'Male', 'Female', or 'Other' (or M/F/O)."
    return True, mapping[clean], ""


def validate_department(dept_str: str) -> Tuple[bool, str, str]:
    """
    Validates department code or name.
    """
    clean = str(dept_str).strip().upper()
    if not clean:
        return False, "", "Department name cannot be blank."
    if len(clean) < 2 or len(clean) > 30:
        return False, "", "Department name must be between 2 and 30 characters."
    return True, clean, ""


def validate_year(year_str: str) -> Tuple[bool, int, str]:
    """
    Validates academic year of study.
    Rules: Integer from 1 to 4.
    """
    clean = str(year_str).strip()
    if clean not in ["1", "2", "3", "4"]:
        return False, 0, "Academic year must be between 1 and 4."
    return True, int(clean), ""


def validate_phone(phone_str: str, field_label: str = "Phone Number") -> Tuple[bool, str, str]:
    """
    Validates a 10-digit telephone/mobile number.
    Rules: Exactly 10 digits, starts with 6, 7, 8, or 9 (Indian Standard) or any 10-digit number.
    """
    clean = re.sub(r"[\s\-\(\)\+]", "", str(phone_str))
    if len(clean) == 12 and clean.startswith("91"):
        clean = clean[2:]
    
    if not clean.isdigit() or len(clean) != 10:
        return False, "", f"{field_label} must contain exactly 10 numerical digits."
    return True, clean, ""


def validate_email(email_str: str) -> Tuple[bool, str, str]:
    """
    Validates an email address against RFC standards.
    """
    clean = str(email_str).strip().lower()
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    if not re.match(pattern, clean):
        return False, "", "Please enter a valid email address (e.g., student@university.edu)."
    return True, clean, ""


def validate_dob(dob_str: str) -> Tuple[bool, str, str]:
    """
    Validates a date of birth in YYYY-MM-DD format and checks plausible age.
    """
    clean = str(dob_str).strip()
    try:
        parsed_date = datetime.strptime(clean, "%Y-%m-%d")
        now = datetime.now()
        approx_age = now.year - parsed_date.year - ((now.month, now.day) < (parsed_date.month, parsed_date.day))
        if approx_age < 15 or approx_age > 40:
            return False, "", f"Date of birth corresponds to age {approx_age}, which falls outside valid student age."
        return True, clean, ""
    except ValueError:
        return False, "", "Date of Birth must be in standard 'YYYY-MM-DD' format (e.g., 2004-05-14)."


def validate_blood_group(bg_str: str) -> Tuple[bool, str, str]:
    """
    Validates medical blood group classification.
    Valid choices: A+, A-, B+, B-, O+, O-, AB+, AB-.
    """
    clean = str(bg_str).strip().upper()
    valid_groups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]
    if clean not in valid_groups:
        return False, "", f"Blood group must be one of: {', '.join(valid_groups)}"
    return True, clean, ""


def validate_marks(marks_str: str, subject_name: str = "Subject") -> Tuple[bool, float, str]:
    """
    Validates subject examination marks.
    Rules: Numerical float between 0.0 and 100.0 inclusive.
    """
    clean = str(marks_str).strip()
    try:
        val = float(clean)
        if val < 0.0 or val > 100.0:
            return False, 0.0, f"Marks for {subject_name} must be between 0.0 and 100.0."
        return True, round(val, 2), ""
    except ValueError:
        return False, 0.0, f"Invalid number entered for {subject_name} marks."


def validate_attendance(att_str: str) -> Tuple[bool, float, str]:
    """
    Validates attendance percentage.
    Rules: Numerical float between 0.0 and 100.0.
    """
    clean = str(att_str).strip()
    try:
        val = float(clean)
        if val < 0.0 or val > 100.0:
            return False, 100.0, "Attendance percentage must be between 0.0 and 100.0."
        return True, round(val, 2), ""
    except ValueError:
        return False, 100.0, "Invalid number entered for attendance."


# =============================================================================
# Interactive Table Rendering & Pagination
# =============================================================================

def print_table(students: List[Any], title: str = "STUDENT DIRECTORY", page: int = 1, per_page: int = 8) -> None:
    """
    Renders a formatted ASCII table of students with color-coded grades.
    
    Args:
        students (List[Student]): List of Student objects to format.
        title (str): Table header title.
        page (int): Current pagination page (1-indexed).
        per_page (int): Records per page.
    """
    if not students:
        print_warning("No student records found matching the query.")
        return

    total_records = len(students)
    total_pages = max(1, (total_records + per_page - 1) // per_page)
    curr_page = max(1, min(page, total_pages))

    start_idx = (curr_page - 1) * per_page
    end_idx = min(start_idx + per_page, total_records)
    subset = students[start_idx:end_idx]

    # Header bar
    print(f"\n{Colors.CYAN}{'='*108}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.WHITE} {title.upper()} ── Page {curr_page} of {total_pages} ({total_records} Total Records){Colors.RESET}".center(118))
    print(f"{Colors.CYAN}{'='*108}{Colors.RESET}")

    # Column Headers
    header_fmt = f"{Colors.BOLD}{Colors.YELLOW}{'#':<3} │ {'ID':<8} │ {'NAME':<18} │ {'DEPT':<8} │ {'YR':<2} │ {'TOTAL':>5} │ {'PCT%':>6} │ {'GRD':<3} │ {'CGPA':>4} │ {'ATT%':>5} │ {'CONTACT':<10}{Colors.RESET}"
    print(header_fmt)
    print(f"{Colors.DIM}{'─'*3}─┼─{'─'*8}─┼─{'─'*18}─┼─{'─'*8}─┼─{'─'*2}─┼─{'─'*5}─┼─{'─'*6}─┼─{'─'*3}─┼─{'─'*4}─┼─{'─'*5}─┼─{'─'*10}{Colors.RESET}")

    # Rows
    for i, s in enumerate(subset, start=start_idx + 1):
        # Colorize grade
        if s.grade in ["O", "A+"]:
            grd_colored = f"{Colors.GREEN}{s.grade:<3}{Colors.RESET}"
        elif s.grade in ["A", "B+"]:
            grd_colored = f"{Colors.CYAN}{s.grade:<3}{Colors.RESET}"
        elif s.grade in ["B", "C"]:
            grd_colored = f"{Colors.YELLOW}{s.grade:<3}{Colors.RESET}"
        else:
            grd_colored = f"{Colors.RED}{s.grade:<3}{Colors.RESET}"

        name_trunc = (s.name[:16] + "..") if len(s.name) > 18 else s.name
        dept_trunc = s.department[:8]
        phone_display = s.phone[:10]

        row = (
            f"{i:<3} │ {s.student_id:<8} │ {name_trunc:<18} │ {dept_trunc:<8} │ "
            f"{s.year:<2} │ {s.total_marks:>5.1f} │ {s.percentage:>5.1f}% │ "
            f"{grd_colored} │ {s.cgpa:>4.2f} │ {s.attendance:>4.1f}% │ {phone_display:<10}"
        )
        print(row)

    print(f"{Colors.CYAN}{'='*108}{Colors.RESET}\n")
