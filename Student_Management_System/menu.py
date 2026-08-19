"""
menu.py - Interactive Console Menus, Prompts, and Forms
======================================================
This module encapsulates all terminal UI screens, banners, interactive
prompts, input gathering forms, and menu hierarchies for the Student
Management System.

Key Capabilities:
- Displays styled ANSI main navigation and sub-menus
- Handles step-by-step interactive student intake and update forms
- Provides robust validated input prompts with 'cancel' support
- Renders detailed analytical dashboards in clear ASCII format
"""

import sys
from typing import Optional, Tuple, Dict, Any, Callable

from student import Student
from utils import (
    Colors, colorize, clear_screen, pause_for_user,
    print_success, print_error, print_warning, print_info,
    validate_student_id, validate_name, validate_age, validate_gender,
    validate_department, validate_year, validate_phone, validate_email,
    validate_dob, validate_blood_group, validate_marks, validate_attendance
)


def display_app_banner() -> None:
    """Renders the top stylized application header."""
    print(f"{Colors.CYAN}╔{'═'*78}╗{Colors.RESET}")
    print(f"{Colors.CYAN}║{Colors.BOLD}{Colors.WHITE}               🎓  STUDENT MANAGEMENT SYSTEM  (Python 3.12+)               {Colors.RESET}{Colors.CYAN}║{Colors.RESET}")
    print(f"{Colors.CYAN}║{Colors.DIM}         Robust CRUD • Academic Analytics • Automated Grading • JSON DB         {Colors.RESET}{Colors.CYAN}║{Colors.RESET}")
    print(f"{Colors.CYAN}╚{'═'*78}╝{Colors.RESET}")


def show_main_menu(total_students: int = 0) -> None:
    """
    Prints the categorized main navigation menu.
    
    Args:
        total_students (int): Current count of students enrolled.
    """
    count_badge = colorize(f"[{total_students} Students Enrolled]", Colors.GREEN if total_students > 0 else Colors.YELLOW)
    print(f"\n{Colors.BOLD}{Colors.WHITE}MAIN NAVIGATION DASHBOARD {count_badge}{Colors.RESET}")
    print(f"{Colors.DIM}{'─'*80}{Colors.RESET}")
    
    col1 = [
        f"{Colors.CYAN}[1]{Colors.RESET}  ➕ Add New Student",
        f"{Colors.CYAN}[2]{Colors.RESET}  📋 Display All Students",
        f"{Colors.CYAN}[3]{Colors.RESET}  🔍 Search Student by ID",
        f"{Colors.CYAN}[4]{Colors.RESET}  🔎 Search Student by Name",
        f"{Colors.CYAN}[5]{Colors.RESET}  ✏️  Update Student Record",
        f"{Colors.CYAN}[6]{Colors.RESET}  🗑️  Delete Student Record",
        f"{Colors.CYAN}[7]{Colors.RESET}  👥 View Total Students Count"
    ]

    col2 = [
        f"{Colors.CYAN}[8]{Colors.RESET}  🥇 Find Topper Student",
        f"{Colors.CYAN}[9]{Colors.RESET}  📉 Find Lowest Scorer",
        f"{Colors.CYAN}[10]{Colors.RESET} 🗂️  Generate Report Card",
        f"{Colors.CYAN}[11]{Colors.RESET} 🔤 Sort Students by Name",
        f"{Colors.CYAN}[12]{Colors.RESET} 🎯 Sort Students by Marks",
        f"{Colors.CYAN}[13]{Colors.RESET} 📈 Sort by Percentage",
        f"{Colors.CYAN}[14]{Colors.RESET} 🏢 Department-wise View"
    ]

    col3 = [
        f"{Colors.CYAN}[15]{Colors.RESET} 🏆 Grade-wise View",
        f"{Colors.CYAN}[16]{Colors.RESET} 📊 Department & Marks Stats",
        f"{Colors.CYAN}[17]{Colors.RESET} 💾 Backup Database",
        f"{Colors.CYAN}[18]{Colors.RESET} 🔄 Restore Database",
        f"{Colors.CYAN}[19]{Colors.RESET} 📤 Export to CSV",
        f"{Colors.CYAN}[20]{Colors.RESET} 📥 Import from JSON",
        f"{Colors.CYAN}[21]{Colors.RESET} 🔐 Admin Security & Reset"
    ]

    for i in range(len(col1)):
        c1 = col1[i]
        c2 = col2[i] if i < len(col2) else ""
        c3 = col3[i] if i < len(col3) else ""
        print(f" {c1:<34}  {c2:<34}  {c3}")

    print(f"{Colors.DIM}{'─'*80}{Colors.RESET}")
    print(f" {Colors.RED}[0]  🚪 Exit Application{Colors.RESET}")
    print(f"{Colors.CYAN}{'═'*80}{Colors.RESET}")


def get_validated_input(
    prompt_text: str,
    validator_func: Callable[[str], Tuple[bool, Any, str]],
    default_val: Optional[Any] = None,
    allow_cancel: bool = True
) -> Optional[Any]:
    """
    Repeatedly prompts the user until input satisfies the provided validation function.
    
    Args:
        prompt_text (str): Prompt message shown to the user.
        validator_func (Callable): Function returning (is_valid, cleaned_val, err_msg).
        default_val (Any, optional): Value used if input is left blank.
        allow_cancel (bool): If True, typing 'cancel' or 'c' returns None.
        
    Returns:
        Optional[Any]: Validated value, default value, or None if cancelled.
    """
    default_str = f" [{default_val}]" if default_val is not None else ""
    cancel_hint = f"{Colors.DIM}(type 'c' to cancel){Colors.RESET}" if allow_cancel else ""

    while True:
        try:
            raw_input = input(f"{Colors.BOLD}{prompt_text}{default_str}:{Colors.RESET} {cancel_hint} ").strip()
            
            if allow_cancel and raw_input.lower() in ["cancel", "c"]:
                print_info("Operation cancelled by user.")
                return None

            if not raw_input and default_val is not None:
                return default_val

            is_valid, cleaned_val, err_msg = validator_func(raw_input)
            if is_valid:
                return cleaned_val
            else:
                print(f"   {Colors.RED}✖ {err_msg}{Colors.RESET}")
        except (KeyboardInterrupt, EOFError):
            print("\n")
            print_info("Action cancelled.")
            return None


def prompt_new_student_form(existing_ids: list) -> Optional[Student]:
    """
    Guides the user through an interactive, field-by-field intake form
    to register a new student with comprehensive validation.
    
    Args:
        existing_ids (list): List of already existing student IDs to prevent duplicates.
        
    Returns:
        Optional[Student]: Instantiated Student object or None if aborted.
    """
    print(f"\n{Colors.BOLD}{Colors.CYAN}═══ ➕ NEW STUDENT REGISTRATION FORM ═══{Colors.RESET}")
    print(f"{Colors.DIM}Enter student details. You can type 'c' anytime to cancel.{Colors.RESET}\n")

    # 1. Student ID
    def check_unique_id(sid_str: str) -> Tuple[bool, str, str]:
        valid, val, err = validate_student_id(sid_str)
        if not valid:
            return False, "", err
        if val in existing_ids:
            return False, "", f"Student ID '{val}' already exists! Please provide a unique ID."
        return True, val, ""

    student_id = get_validated_input("1. Student ID (e.g., STU101)", check_unique_id)
    if not student_id: return None

    # 2. Student Name
    name = get_validated_input("2. Full Name", lambda s: validate_name(s, "Student Name"))
    if not name: return None

    # 3. Age
    age = get_validated_input("3. Age (16-35)", validate_age, default_val=18)
    if age is None: return None

    # 4. Gender
    gender = get_validated_input("4. Gender (Male/Female/Other)", validate_gender, default_val="Male")
    if not gender: return None

    # 5. Department
    department = get_validated_input("5. Department (e.g., CSE, ECE, MECH, IT, CIVIL)", validate_department, default_val="CSE")
    if not department: return None

    # 6. Year
    year = get_validated_input("6. Academic Year of Study (1-4)", validate_year, default_val=1)
    if year is None: return None

    # 7. Contact Phone
    phone = get_validated_input("7. Phone Number (10 digits)", lambda s: validate_phone(s, "Phone"))
    if not phone: return None

    # 8. Email
    email = get_validated_input("8. Email Address", validate_email)
    if not email: return None

    # 9. Address
    def check_address(s: str) -> Tuple[bool, str, str]:
        c = s.strip()
        return (True, c, "") if c else (False, "", "Address cannot be empty.")
    address = get_validated_input("9. Residential Address", check_address)
    if not address: return None

    # 10. Date of Birth
    dob = get_validated_input("10. Date of Birth (YYYY-MM-DD)", validate_dob, default_val="2005-01-01")
    if not dob: return None

    # 11. Blood Group
    blood_group = get_validated_input("11. Blood Group (A+, B+, O+, AB+, etc.)", validate_blood_group, default_val="O+")
    if not blood_group: return None

    # 12. Parent/Guardian Name
    parent_name = get_validated_input("12. Parent / Guardian Name", lambda s: validate_name(s, "Parent Name"))
    if not parent_name: return None

    # 13. Parent Phone
    parent_phone = get_validated_input("13. Parent Contact Phone (10 digits)", lambda s: validate_phone(s, "Parent Phone"))
    if not parent_phone: return None

    print(f"\n{Colors.BOLD}{Colors.YELLOW}── 📚 Academic Marks Intake (0.0 to 100.0) ──{Colors.RESET}")

    # 14-18. 5 Subjects Marks
    tamil = get_validated_input("14. Marks in Tamil (0-100)", lambda s: validate_marks(s, "Tamil"), default_val=0.0)
    if tamil is None: return None

    english = get_validated_input("15. Marks in English (0-100)", lambda s: validate_marks(s, "English"), default_val=0.0)
    if english is None: return None

    maths = get_validated_input("16. Marks in Mathematics (0-100)", lambda s: validate_marks(s, "Mathematics"), default_val=0.0)
    if maths is None: return None

    science = get_validated_input("17. Marks in Science (0-100)", lambda s: validate_marks(s, "Science"), default_val=0.0)
    if science is None: return None

    social = get_validated_input("18. Marks in Social Science (0-100)", lambda s: validate_marks(s, "Social Science"), default_val=0.0)
    if social is None: return None

    # Attendance
    attendance = get_validated_input("19. Attendance Percentage (0-100)", validate_attendance, default_val=100.0)
    if attendance is None: return None

    new_student = Student(
        student_id=student_id,
        name=name,
        age=age,
        gender=gender,
        department=department,
        year=year,
        phone=phone,
        email=email,
        address=address,
        dob=dob,
        blood_group=blood_group,
        parent_name=parent_name,
        parent_phone=parent_phone,
        tamil=tamil,
        english=english,
        maths=maths,
        science=science,
        social=social,
        attendance=attendance
    )

    return new_student


def prompt_update_student_form(student: Student) -> Dict[str, Any]:
    """
    Presents an interactive menu to update specific fields of a student.
    
    Args:
        student (Student): Existing student record.
        
    Returns:
        Dict[str, Any]: Dictionary of modified fields.
    """
    print(f"\n{Colors.BOLD}{Colors.CYAN}═══ ✏️  UPDATE RECORD FOR: {student.name} ({student.student_id}) ═══{Colors.RESET}")
    print(f"""
  {Colors.YELLOW}[1]{Colors.RESET} Personal Info (Name, Age, Gender, DOB, Blood Group)
  {Colors.YELLOW}[2]{Colors.RESET} Contact Info  (Phone, Email, Address, Parent Details)
  {Colors.YELLOW}[3]{Colors.RESET} Academic Info (Department, Year, Attendance)
  {Colors.YELLOW}[4]{Colors.RESET} Subject Marks (Tamil, English, Maths, Science, Social)
  {Colors.YELLOW}[5]{Colors.RESET} Update All Fields
  {Colors.RED}[0]{Colors.RESET} Cancel and Return
""")
    choice = input(f"{Colors.BOLD}Select category to update (0-5):{Colors.RESET} ").strip()
    updates = {}

    if choice == "1" or choice == "5":
        new_name = get_validated_input("New Name", lambda s: validate_name(s, "Name"), default_val=student.name)
        if new_name: updates["name"] = new_name
        
        new_age = get_validated_input("New Age", validate_age, default_val=student.age)
        if new_age is not None: updates["age"] = new_age
        
        new_gender = get_validated_input("New Gender", validate_gender, default_val=student.gender)
        if new_gender: updates["gender"] = new_gender
        
        new_dob = get_validated_input("New DOB (YYYY-MM-DD)", validate_dob, default_val=student.dob)
        if new_dob: updates["dob"] = new_dob
        
        new_bg = get_validated_input("New Blood Group", validate_blood_group, default_val=student.blood_group)
        if new_bg: updates["blood_group"] = new_bg

    if choice == "2" or choice == "5":
        new_phone = get_validated_input("New Phone", lambda s: validate_phone(s, "Phone"), default_val=student.phone)
        if new_phone: updates["phone"] = new_phone
        
        new_email = get_validated_input("New Email", validate_email, default_val=student.email)
        if new_email: updates["email"] = new_email
        
        new_addr = get_validated_input("New Address", lambda s: (True, s.strip(), "") if s.strip() else (False, "", "Cannot be blank"), default_val=student.address)
        if new_addr: updates["address"] = new_addr
        
        new_pname = get_validated_input("New Parent Name", lambda s: validate_name(s, "Parent Name"), default_val=student.parent_name)
        if new_pname: updates["parent_name"] = new_pname
        
        new_pphone = get_validated_input("New Parent Phone", lambda s: validate_phone(s, "Parent Phone"), default_val=student.parent_phone)
        if new_pphone: updates["parent_phone"] = new_pphone

    if choice == "3" or choice == "5":
        new_dept = get_validated_input("New Department", validate_department, default_val=student.department)
        if new_dept: updates["department"] = new_dept
        
        new_yr = get_validated_input("New Year (1-4)", validate_year, default_val=student.year)
        if new_yr is not None: updates["year"] = new_yr
        
        new_att = get_validated_input("New Attendance %", validate_attendance, default_val=student.attendance)
        if new_att is not None: updates["attendance"] = new_att

    if choice == "4" or choice == "5":
        t = get_validated_input("Tamil Marks", lambda s: validate_marks(s, "Tamil"), default_val=student.tamil)
        if t is not None: updates["tamil"] = t
        
        e = get_validated_input("English Marks", lambda s: validate_marks(s, "English"), default_val=student.english)
        if e is not None: updates["english"] = e
        
        m = get_validated_input("Maths Marks", lambda s: validate_marks(s, "Maths"), default_val=student.maths)
        if m is not None: updates["maths"] = m
        
        sc = get_validated_input("Science Marks", lambda s: validate_marks(s, "Science"), default_val=student.science)
        if sc is not None: updates["science"] = sc
        
        so = get_validated_input("Social Marks", lambda s: validate_marks(s, "Social"), default_val=student.social)
        if so is not None: updates["social"] = so

    return updates
