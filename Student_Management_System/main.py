"""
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
        # Resolve path relative to script directory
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
                print("\n")
                print_info("Interrupt detected. Returning to main menu.")
                pause_for_user()
            except Exception as unhandled_err:
                print_error(f"An unexpected error occurred: {unhandled_err}")
                pause_for_user()

    # -------------------------------------------------------------------------
    # Feature Handlers
    # -------------------------------------------------------------------------

    def handle_add_student(self) -> None:
        """Feature 1: Intake and register a new student."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── Add Student Record ──{Colors.RESET}")
        existing_ids = list(self.db.students.keys())
        student_obj = prompt_new_student_form(existing_ids)
        
        if student_obj:
            success, msg = self.db.add_student(student_obj)
            if success:
                print_success(msg)
                print(f"Total Marks: {student_obj.total_marks}/500 | Percentage: {student_obj.percentage}% | Grade: {student_obj.grade}")
            else:
                print_error(msg)
        pause_for_user()

    def handle_display_all(self) -> None:
        """Feature 2: Display all students with pagination."""
        students = self.db.get_all_students()
        if not students:
            print_warning("Database is currently empty. Add a student using option [1].")
            pause_for_user()
            return

        page = 1
        per_page = 8
        total_pages = max(1, (len(students) + per_page - 1) // per_page)

        while True:
            clear_screen()
            display_app_banner()
            print_table(students, title="ALL ENROLLED STUDENTS", page=page, per_page=per_page)

            if total_pages == 1:
                break

            print(f"{Colors.DIM}Navigation: [N] Next Page | [P] Previous Page | [1-{total_pages}] Jump to Page | [Q] Return{Colors.RESET}")
            nav = input(f"{Colors.BOLD}Select action:{Colors.RESET} ").strip().lower()
            if nav in ["n", "next"] and page < total_pages:
                page += 1
            elif nav in ["p", "prev"] and page > 1:
                page -= 1
            elif nav.isdigit() and 1 <= int(nav) <= total_pages:
                page = int(nav)
            elif nav in ["q", "quit", ""]:
                break
        
        pause_for_user()

    def handle_search_by_id(self) -> None:
        """Feature 3: Search student by exact ID."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── Search Student by ID ──{Colors.RESET}")
        sid = get_validated_input("Enter Student ID to look up", validate_student_id)
        if not sid:
            return

        student = self.db.get_student_by_id(sid)
        if student:
            rank, total = self.db.get_student_rank(student.student_id)
            print_success(f"Match found for ID '{sid}'!")
            print(student.generate_report_card(rank=rank, total_count=total))
        else:
            print_error(f"No student found with ID '{sid}'.")
        pause_for_user()

    def handle_search_by_name(self) -> None:
        """Feature 4: Search student by name substring."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── Search Student by Name ──{Colors.RESET}")
        q = get_validated_input("Enter name or partial keyword", lambda s: validate_name(s, "Search Query"))
        if not q:
            return

        matches = self.db.search_by_name(q)
        if matches:
            print_success(f"Found {len(matches)} matching student(s) for query '{q}':")
            print_table(matches, title=f"SEARCH RESULTS FOR '{q}'")
        else:
            print_warning(f"No students found matching '{q}'.")
        pause_for_user()

    def handle_update_student(self) -> None:
        """Feature 5: Modify fields of an existing student."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── Update Student Record ──{Colors.RESET}")
        sid = get_validated_input("Enter Student ID of record to modify", validate_student_id)
        if not sid:
            return

        student = self.db.get_student_by_id(sid)
        if not student:
            print_error(f"No student with ID '{sid}' found.")
            pause_for_user()
            return

        updates = prompt_update_student_form(student)
        if updates:
            success, msg = self.db.update_student(sid, **updates)
            if success:
                print_success(msg)
                print_info(f"Updated calculations: Total: {student.total_marks}, Grade: {student.grade}, CGPA: {student.cgpa}")
            else:
                print_error(msg)
        else:
            print_info("No updates were made.")
        pause_for_user()

    def handle_delete_student(self) -> None:
        """Feature 6: Delete a student with confirmation."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── Delete Student Record ──{Colors.RESET}")
        sid = get_validated_input("Enter Student ID to delete", validate_student_id)
        if not sid:
            return

        student = self.db.get_student_by_id(sid)
        if not student:
            print_error(f"No student found with ID '{sid}'.")
            pause_for_user()
            return

        print_warning(f"You are about to permanently delete: {student.name} (ID: {student.student_id}, Dept: {student.department})")
        confirm = input(f"{Colors.BOLD}{Colors.RED}Type 'YES' to confirm deletion:{Colors.RESET} ").strip()
        
        if confirm == "YES":
            success, msg = self.db.delete_student(sid)
            if success:
                print_success(msg)
            else:
                print_error(msg)
        else:
            print_info("Deletion cancelled.")
        pause_for_user()

    def handle_view_total_count(self) -> None:
        """Feature 7: View total count and department breakdown."""
        total = self.db.get_total_count()
        dept_groups = self.db.get_department_wise()
        grade_groups = self.db.get_grade_wise()

        print(f"\n{Colors.CYAN}╔{'═'*58}╗{Colors.RESET}")
        print(f"{Colors.CYAN}║{Colors.BOLD}{Colors.WHITE}              📊 TOTAL STUDENTS ENROLLMENT               {Colors.RESET}{Colors.CYAN}║{Colors.RESET}")
        print(f"{Colors.CYAN}╠{'═'*58}╣{Colors.RESET}")
        print(f"{Colors.CYAN}║{Colors.RESET} Total Active Students : {Colors.BOLD}{Colors.GREEN}{total:<33}{Colors.RESET}{Colors.CYAN}║{Colors.RESET}")
        print(f"{Colors.CYAN}╟{'─'*58}╢{Colors.RESET}")
        print(f"{Colors.CYAN}║{Colors.BOLD}{Colors.YELLOW} Department Breakdown:{Colors.RESET}{' ':>34}{Colors.CYAN}║{Colors.RESET}")
        for dept, students in dept_groups.items():
            print(f"{Colors.CYAN}║{Colors.RESET}   • {dept:<20} : {len(students):>3} students{' ':>22}{Colors.CYAN}║{Colors.RESET}")
        print(f"{Colors.CYAN}╟{'─'*58}╢{Colors.RESET}")
        print(f"{Colors.CYAN}║{Colors.BOLD}{Colors.YELLOW} Grade Distribution:{Colors.RESET}{' ':>36}{Colors.CYAN}║{Colors.RESET}")
        for grd, students in grade_groups.items():
            if len(students) > 0:
                print(f"{Colors.CYAN}║{Colors.RESET}   • Grade {grd:<14} : {len(students):>3} students{' ':>22}{Colors.CYAN}║{Colors.RESET}")
        print(f"{Colors.CYAN}╚{'═'*58}╝{Colors.RESET}")
        pause_for_user()

    def handle_find_topper(self) -> None:
        """Feature 8: Identify top scoring student."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 🥇 Academic Topper Finder ──{Colors.RESET}")
        dept_filter = input(f"{Colors.DIM}Filter by Department (press [ENTER] for overall):{Colors.RESET} ").strip()
        
        topper = self.db.find_topper(department=dept_filter if dept_filter else None)
        if topper:
            scope = f"in {dept_filter.upper()}" if dept_filter else "Overall Cohort"
            rank, total = self.db.get_student_rank(topper.student_id)
            print_success(f"Top Scorer ({scope}): {topper.name} with {topper.total_marks}/500 ({topper.percentage}%)")
            print(topper.generate_report_card(rank=rank, total_count=total))
        else:
            print_warning("No student records found to evaluate.")
        pause_for_user()

    def handle_find_lowest_scorer(self) -> None:
        """Feature 9: Identify student needing remedial support."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 📉 Lowest Scorer / Academic Attention ──{Colors.RESET}")
        lowest = self.db.find_lowest_scorer()
        if lowest:
            rank, total = self.db.get_student_rank(lowest.student_id)
            print_warning(f"Lowest Scorer: {lowest.name} with {lowest.total_marks}/500 ({lowest.percentage}%, Grade: {lowest.grade})")
            print(lowest.generate_report_card(rank=rank, total_count=total))
        else:
            print_warning("No student records available.")
        pause_for_user()

    def handle_generate_report_card(self) -> None:
        """Feature 10: Generate full ASCII report card and optionally save to text file."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── Generate Student Report Card ──{Colors.RESET}")
        sid = get_validated_input("Enter Student ID", validate_student_id)
        if not sid:
            return

        student = self.db.get_student_by_id(sid)
        if not student:
            print_error(f"Student with ID '{sid}' not found.")
            pause_for_user()
            return

        rank, total = self.db.get_student_rank(student.student_id)
        report = student.generate_report_card(rank=rank, total_count=total)
        print(report)

        save_choice = input(f"\n{Colors.BOLD}Would you like to export this report to a text file? (y/n):{Colors.RESET} ").strip().lower()
        if save_choice in ["y", "yes"]:
            filename = f"report_card_{student.student_id}.txt"
            try:
                with open(filename, "w", encoding="utf-8") as f:
                    f.write(report)
                print_success(f"Report card successfully saved to '{filename}'.")
            except Exception as e:
                print_error(f"Failed to save file: {e}")
        pause_for_user()

    def handle_sort_by_name(self) -> None:
        """Feature 11: Sort students by name."""
        order = input(f"{Colors.BOLD}Sort Order: [1] A to Z (Ascending) | [2] Z to A (Descending) [1]:{Colors.RESET} ").strip()
        reverse = (order == "2")
        sorted_list = self.db.sort_by_name(reverse=reverse)
        direction = "Z to A" if reverse else "A to Z"
        print_table(sorted_list, title=f"STUDENTS SORTED BY NAME ({direction})")
        pause_for_user()

    def handle_sort_by_marks(self) -> None:
        """Feature 12: Sort students by marks."""
        order = input(f"{Colors.BOLD}Sort Order: [1] Highest First | [2] Lowest First [1]:{Colors.RESET} ").strip()
        reverse = (order != "2")
        sorted_list = self.db.sort_by_marks(reverse=reverse)
        direction = "Highest First" if reverse else "Lowest First"
        print_table(sorted_list, title=f"STUDENTS SORTED BY TOTAL MARKS ({direction})")
        pause_for_user()

    def handle_sort_by_percentage(self) -> None:
        """Feature 13: Sort students by percentage."""
        order = input(f"{Colors.BOLD}Sort Order: [1] Highest % First | [2] Lowest % First [1]:{Colors.RESET} ").strip()
        reverse = (order != "2")
        sorted_list = self.db.sort_by_percentage(reverse=reverse)
        direction = "Highest % First" if reverse else "Lowest % First"
        print_table(sorted_list, title=f"STUDENTS SORTED BY PERCENTAGE ({direction})")
        pause_for_user()

    def handle_department_wise_view(self) -> None:
        """Feature 14: Display students grouped by department."""
        dept_map = self.db.get_department_wise()
        if not dept_map:
            print_warning("No department records available.")
            pause_for_user()
            return

        for dept, students in dept_map.items():
            print_table(students, title=f"DEPARTMENT: {dept} ({len(students)} Students)")
        pause_for_user()

    def handle_grade_wise_view(self) -> None:
        """Feature 15: Display students grouped by grade."""
        grade_map = self.db.get_grade_wise()
        for grade, students in grade_map.items():
            if students:
                print_table(students, title=f"GRADE '{grade}' ({len(students)} Students)")
        pause_for_user()

    def handle_analytics_dashboard(self) -> None:
        """Feature 16: Comprehensive Department & Marks Analytics."""
        clear_screen()
        display_app_banner()
        print(f"\n{Colors.BOLD}{Colors.CYAN}═══ 📊 COMPREHENSIVE ACADEMIC PERFORMANCE DASHBOARD ═══{Colors.RESET}\n")

        # 1. Subject Breakdown
        sub_analysis = self.db.get_subject_analysis()
        if sub_analysis:
            print(f"{Colors.BOLD}{Colors.YELLOW}1. Subject Performance Analysis (5 Core Subjects):{Colors.RESET}")
            print(f"{Colors.CYAN}{'─'*74}{Colors.RESET}")
            print(f"{'Subject':<16} │ {'Average':>8} │ {'Highest':>8} │ {'Lowest':>8} │ {'Pass Rate':>10}")
            print(f"{Colors.DIM}{'─'*16}─┼─{'─'*8}─┼─{'─'*8}─┼─{'─'*8}─┼─{'─'*10}{Colors.RESET}")
            for sub_name, stats in sub_analysis.items():
                print(f"{sub_name:<16} │ {stats['average']:>8.1f} │ {stats['highest']:>8.1f} │ {stats['lowest']:>8.1f} │ {stats['pass_rate']:>9.1f}%")
            print(f"{Colors.CYAN}{'─'*74}{Colors.RESET}\n")

        # 2. Department Breakdown
        dept_stats = self.db.get_department_statistics()
        if dept_stats:
            print(f"{Colors.BOLD}{Colors.YELLOW}2. Department-wise Performance Metrics:{Colors.RESET}")
            print(f"{Colors.CYAN}{'─'*82}{Colors.RESET}")
            print(f"{'Dept':<10} │ {'Students':>8} │ {'Avg Total':>10} │ {'Avg %':>8} │ {'Pass %':>8} │ {'Avg Att%':>8}")
            print(f"{Colors.DIM}{'─'*10}─┼─{'─'*8}─┼─{'─'*10}─┼─{'─'*8}─┼─{'─'*8}─┼─{'─'*8}{Colors.RESET}")
            for dept_name, stats in dept_stats.items():
                print(f"{dept_name:<10} │ {stats['count']:>8} │ {stats['average_total']:>10.1f} │ {stats['average_percentage']:>7.1f}% │ {stats['pass_percentage']:>7.1f}% │ {stats['average_attendance']:>7.1f}%")
            print(f"{Colors.CYAN}{'─'*82}{Colors.RESET}\n")

        # 3. Attendance Alerts
        all_students = self.db.get_all_students()
        low_att = [s for s in all_students if s.attendance < 75.0]
        if low_att:
            print(f"{Colors.BOLD}{Colors.RED}3. ⚠ Low Attendance Alerts (< 75% Requirement):{Colors.RESET}")
            for s in low_att:
                print(f"   • {s.name} ({s.student_id}) - {s.department} Year {s.year}: {s.attendance}% (Phone: {s.parent_phone})")
        else:
            print(f"{Colors.GREEN}✔ All students currently meet the minimum 75% attendance threshold.{Colors.RESET}")

        pause_for_user()

    def handle_backup_database(self) -> None:
        """Feature 17: Create timestamped database backup."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 💾 Database Backup ──{Colors.RESET}")
        success, res = self.db.backup_database()
        if success:
            print_success(f"Snapshot backup saved to: '{res}'")
        else:
            print_error(f"Backup failed: {res}")
        pause_for_user()

    def handle_restore_database(self) -> None:
        """Feature 18: Restore database from existing backup."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 🔄 Database Restore ──{Colors.RESET}")
        
        # Admin authentication required for restore
        pwd = input(f"{Colors.BOLD}Enter Admin Password:{Colors.RESET} ").strip()
        if not self.db.verify_admin_password(pwd):
            print_error("Authentication failed. Database restoration cancelled.")
            pause_for_user()
            return

        backups = self.db.list_backups()
        if not backups:
            print_warning("No backup snapshots found in 'backups/' directory.")
            pause_for_user()
            return

        print(f"\n{Colors.BOLD}Available Backups:{Colors.RESET}")
        for idx, bpath in enumerate(backups, start=1):
            print(f" [{idx}] {os.path.basename(bpath)}")

        choice = input(f"\nSelect backup number to restore (1-{len(backups)}) or 'c' to cancel: ").strip()
        if choice.isdigit() and 1 <= int(choice) <= len(backups):
            target_backup = backups[int(choice) - 1]
            success, msg = self.db.restore_database(target_backup)
            if success:
                print_success(msg)
            else:
                print_error(msg)
        else:
            print_info("Restoration cancelled.")
        pause_for_user()

    def handle_export_csv(self) -> None:
        """Feature 19: Export records to CSV."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 📤 Export to CSV Spreadsheet ──{Colors.RESET}")
        default_file = "students_export.csv"
        custom_path = input(f"Enter filename to save CSV [{default_file}]: ").strip()
        target = custom_path if custom_path else default_file

        success, msg = self.db.export_to_csv(target)
        if success:
            print_success(f"Successfully exported {self.db.get_total_count()} records to '{msg}'.")
        else:
            print_error(msg)
        pause_for_user()

    def handle_import_json(self) -> None:
        """Feature 20: Import external JSON file."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 📥 Import Students from JSON ──{Colors.RESET}")
        import_path = input("Enter path to JSON file to import: ").strip()
        if not import_path:
            print_info("Import cancelled.")
            pause_for_user()
            return

        added, skipped, msg = self.db.import_from_json(import_path)
        if added > 0:
            print_success(msg)
        else:
            print_warning(msg)
        pause_for_user()

    def handle_admin_security(self) -> None:
        """Feature 21: Admin Password Management & Recovery."""
        print(f"\n{Colors.BOLD}{Colors.WHITE}── 🔐 Admin Security & Password Settings ──{Colors.RESET}")
        print(f"""
  {Colors.CYAN}[1]{Colors.RESET} Change Admin Password
  {Colors.CYAN}[2]{Colors.RESET} Forgot Password (Security Question Recovery)
  {Colors.RED}[0]{Colors.RESET} Return to Main Menu
""")
        choice = input(f"{Colors.BOLD}Select option (0-2):{Colors.RESET} ").strip()

        if choice == "1":
            curr_pwd = input("Enter Current Admin Password: ").strip()
            new_pwd = input("Enter New Admin Password (min 4 chars): ").strip()
            success, msg = self.db.change_admin_password(curr_pwd, new_pwd)
            if success:
                print_success(msg)
            else:
                print_error(msg)

        elif choice == "2":
            sec_q = self.db.admin_config.get("security_question")
            print(f"\n{Colors.YELLOW}Security Question:{Colors.RESET} {sec_q}")
            ans = input("Your Answer: ").strip()
            new_pwd = input("Enter New Admin Password: ").strip()
            success, msg = self.db.reset_password_via_security_question(ans, new_pwd)
            if success:
                print_success(msg)
            else:
                print_error(msg)

        pause_for_user()

    def handle_exit(self) -> None:
        """Exit handler."""
        print(f"\n{Colors.CYAN}╔{'═'*68}╗{Colors.RESET}")
        print(f"{Colors.CYAN}║{Colors.BOLD}{Colors.GREEN}   Thank you for using the Python Student Management System!      {Colors.RESET}{Colors.CYAN}║{Colors.RESET}")
        print(f"{Colors.CYAN}║{Colors.DIM}   All student records have been safely synchronized to JSON.    {Colors.RESET}{Colors.CYAN}║{Colors.RESET}")
        print(f"{Colors.CYAN}╚{'═'*68}╝{Colors.RESET}\n")


if __name__ == "__main__":
    app = StudentManagementApp()
    app.run()
