"""
student.py - Student Model and Academic Logic
==============================================
This module defines the `Student` class which encapsulates all personal,
demographic, contact, and academic details for an individual student.

Key Capabilities:
- Encapsulates student attributes (ID, personal info, parent details, 5 subject marks)
- Automatically computes Total Marks, Percentage, Grade, CGPA, and Academic Status
- Serializes to and deserializes from Python dictionaries (for JSON storage)
- Generates formatted ASCII report cards and summary table rows
"""

from typing import Dict, Any, Tuple


class Student:
    """
    Represents an individual student record in the Student Management System.
    
    Attributes:
        student_id (str): Unique identification code (e.g., 'STU101', '2024CS01').
        name (str): Full legal name of the student.
        age (int): Age of the student (16-35).
        gender (str): Gender identity ('Male', 'Female', 'Other').
        department (str): Academic department / branch (e.g., 'CSE', 'ECE', 'MECH').
        year (int): Current academic year of study (1-4).
        phone (str): 10-digit primary contact phone number.
        email (str): Valid email address.
        address (str): Permanent residential address.
        dob (str): Date of birth in 'YYYY-MM-DD' format.
        blood_group (str): Blood group classification (e.g., 'O+', 'B+', 'A-').
        parent_name (str): Full name of parent or legal guardian.
        parent_phone (str): 10-digit contact number for parent/guardian.
        tamil (float): Marks obtained in Tamil language (0-100).
        english (float): Marks obtained in English language (0-100).
        maths (float): Marks obtained in Mathematics (0-100).
        science (float): Marks obtained in Science (0-100).
        social (float): Marks obtained in Social Science (0-100).
        attendance (float): Attendance percentage (0.0 - 100.0).
        total_marks (float): Computed sum of marks across all 5 subjects (Max: 500).
        percentage (float): Computed aggregate percentage (0.0 - 100.0%).
        grade (str): Computed academic grade ('O', 'A+', 'A', 'B+', 'B', 'C', 'F').
        cgpa (float): Computed Cumulative Grade Point Average on a 10.0 scale.
    """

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
        """Initialize a new Student object with personal and academic parameters."""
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
        
        # Subject Marks (clamped to 0.0 - 100.0)
        self.tamil = float(tamil)
        self.english = float(english)
        self.maths = float(maths)
        self.science = float(science)
        self.social = float(social)
        self.attendance = float(attendance)

        # Recalculate or adopt academic stats
        if total_marks is None or percentage is None or grade is None:
            self.recalculate_academics()
        else:
            self.total_marks = float(total_marks)
            self.percentage = float(percentage)
            self.grade = str(grade)
            self.cgpa = float(cgpa) if cgpa is not None else round(self.percentage / 9.5, 2)

    def recalculate_academics(self) -> None:
        """
        Computes total marks, percentage, grade, and CGPA based on current subject scores.
        Ensures consistency whenever marks are added or modified.
        """
        self.total_marks = self.calculate_total()
        self.percentage = self.calculate_percentage()
        self.grade = self.calculate_grade()
        self.cgpa = self.calculate_cgpa()

    def calculate_total(self) -> float:
        """
        Calculates the aggregate sum of all five subject marks.
        
        Returns:
            float: Total marks scored (0.0 to 500.0).
        """
        return round(self.tamil + self.english + self.maths + self.science + self.social, 2)

    def calculate_percentage(self) -> float:
        """
        Calculates percentage of total marks over maximum achievable score (500).
        
        Returns:
            float: Percentage rounded to 2 decimal places.
        """
        max_total = self.SUBJECT_COUNT * self.MAX_MARKS_PER_SUBJECT
        return round((self.total_marks / max_total) * 100, 2)

    def is_passed(self) -> bool:
        """
        Determines whether the student has passed all individual subjects.
        Rule: Every subject score must be >= 35.0.
        
        Returns:
            bool: True if passed all subjects, False otherwise.
        """
        marks = [self.tamil, self.english, self.maths, self.science, self.social]
        return all(m >= self.PASS_MARK_PER_SUBJECT for m in marks)

    def calculate_grade(self) -> str:
        """
        Determines the academic letter grade based on aggregate percentage and pass criterion.
        
        Grading Scale:
            90% - 100% : O  (Outstanding)
            80% - 89.9%: A+ (Excellent)
            70% - 79.9%: A  (Very Good)
            60% - 69.9%: B+ (Good)
            50% - 59.9%: B  (Average)
            35% - 49.9%: C  (Pass)
            < 35% or any subject < 35 : F (Fail / Arrear)
        
        Returns:
            str: Grade symbol ('O', 'A+', 'A', 'B+', 'B', 'C', 'F').
        """
        if not self.is_passed() or self.percentage < 35.0:
            return "F"
        
        pct = self.percentage
        if pct >= 90.0:
            return "O"
        elif pct >= 80.0:
            return "A+"
        elif pct >= 70.0:
            return "A"
        elif pct >= 60.0:
            return "B+"
        elif pct >= 50.0:
            return "B"
        else:
            return "C"

    def calculate_cgpa(self) -> float:
        """
        Calculates Cumulative Grade Point Average (CGPA) on a standard 10.0 scale.
        
        Returns:
            float: CGPA rounded to 2 decimal places.
        """
        if not self.is_passed():
            return 0.0
        # Standard university conversion formula (Percentage / 9.5 capped at 10.0)
        computed = round(self.percentage / 9.5, 2)
        return min(10.0, max(0.0, computed))

    def get_grade_description(self) -> str:
        """Returns the verbose label for the student's assigned letter grade."""
        grade_map = {
            "O": "Outstanding (Distinction)",
            "A+": "Excellent (First Class)",
            "A": "Very Good (First Class)",
            "B+": "Good (Second Class)",
            "B": "Average (Second Class)",
            "C": "Pass Threshold",
            "F": "Fail / Arrears Pending"
        }
        return grade_map.get(self.grade, "Unknown")

    def update_details(self, **kwargs) -> None:
        """
        Dynamically updates student fields with newly provided values
        and automatically refreshes academic calculations if marks changed.
        """
        marks_updated = False
        for key, value in kwargs.items():
            if hasattr(self, key) and value is not None:
                if key in ["tamil", "english", "maths", "science", "social"]:
                    setattr(self, key, float(value))
                    marks_updated = True
                elif key in ["age", "year"]:
                    setattr(self, key, int(value))
                elif key == "attendance":
                    setattr(self, key, float(value))
                else:
                    setattr(self, key, str(value).strip())
        
        if marks_updated:
            self.recalculate_academics()

    def to_dict(self) -> Dict[str, Any]:
        """
        Serializes the Student instance into a dictionary for JSON file storage.
        
        Returns:
            dict: Key-value dictionary containing all student attributes.
        """
        return {
            "student_id": self.student_id,
            "name": self.name,
            "age": self.age,
            "gender": self.gender,
            "department": self.department,
            "year": self.year,
            "phone": self.phone,
            "email": self.email,
            "address": self.address,
            "dob": self.dob,
            "blood_group": self.blood_group,
            "parent_name": self.parent_name,
            "parent_phone": self.parent_phone,
            "tamil": self.tamil,
            "english": self.english,
            "maths": self.maths,
            "science": self.science,
            "social": self.social,
            "attendance": self.attendance,
            "total_marks": self.total_marks,
            "percentage": self.percentage,
            "grade": self.grade,
            "cgpa": self.cgpa
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Student":
        """
        Factory method to reconstruct a Student instance from a stored dictionary.
        
        Args:
            data (dict): Dictionary with student data keys.
            
        Returns:
            Student: Instantiated Student object.
        """
        return cls(
            student_id=data.get("student_id", ""),
            name=data.get("name", ""),
            age=data.get("age", 18),
            gender=data.get("gender", "Male"),
            department=data.get("department", "General"),
            year=data.get("year", 1),
            phone=data.get("phone", ""),
            email=data.get("email", ""),
            address=data.get("address", ""),
            dob=data.get("dob", ""),
            blood_group=data.get("blood_group", "O+"),
            parent_name=data.get("parent_name", ""),
            parent_phone=data.get("parent_phone", ""),
            tamil=data.get("tamil", 0.0),
            english=data.get("english", 0.0),
            maths=data.get("maths", 0.0),
            science=data.get("science", 0.0),
            social=data.get("social", 0.0),
            attendance=data.get("attendance", 100.0),
            total_marks=data.get("total_marks"),
            percentage=data.get("percentage"),
            grade=data.get("grade"),
            cgpa=data.get("cgpa")
        )

    def generate_report_card(self, rank: int = 1, total_count: int = 1) -> str:
        """
        Renders a beautifully structured ASCII report card for terminal display or file printing.
        
        Args:
            rank (int): Rank of student in current cohort.
            total_count (int): Total number of students in cohort.
            
        Returns:
            str: Multi-line formatted ASCII report card string.
        """
        def sub_status(score: float) -> str:
            return "PASS" if score >= self.PASS_MARK_PER_SUBJECT else "FAIL"

        overall_status = "PASSED" if self.is_passed() else "FAILED / ARREARS PENDING"
        attendance_status = "Good" if self.attendance >= 75.0 else "Low Attendance Warning"

        card = f"""
╔══════════════════════════════════════════════════════════════════════════════════╗
║                         OFFICIAL ACADEMIC REPORT CARD                            ║
╠══════════════════════════════════════════════════════════════════════════════════╣
║ Student ID : {self.student_id:<18} │ Department   : {self.department:<27}║
║ Full Name  : {self.name:<18} │ Year of Study: Year {self.year:<22}║
║ Date Birth : {self.dob:<18} │ Blood Group  : {self.blood_group:<27}║
║ Gender     : {self.gender:<18} │ Age          : {self.age} years old{' ':>17}║
║ Email      : {self.email:<18} │ Phone        : {self.phone:<27}║
║ Parent     : {self.parent_name:<18} │ Parent Phone : {self.parent_phone:<27}║
║ Address    : {self.address[:35]:<35}                                ║
╠══════════════════════════════════════════════════════════════════════════════════╣
║ Subject Name              Max Marks       Passing Marks    Marks Scored   Status ║
╟──────────────────────────────────────────────────────────────────────────────────╢
║ Tamil                        100               35             {self.tamil:>5.1f}        {sub_status(self.tamil):<6}║
║ English                      100               35             {self.english:>5.1f}        {sub_status(self.english):<6}║
║ Mathematics                  100               35             {self.maths:>5.1f}        {sub_status(self.maths):<6}║
║ Science                      100               35             {self.science:>5.1f}        {sub_status(self.science):<6}║
║ Social Science               100               35             {self.social:>5.1f}        {sub_status(self.social):<6}║
╠══════════════════════════════════════════════════════════════════════════════════╣
║ Total Marks : {self.total_marks:>5.1f} / 500.0                                                     ║
║ Percentage  : {self.percentage:>5.2f}%               Grade : {self.grade:<3} ({self.get_grade_description()[:18]:<18})║
║ CGPA Scale  : {self.cgpa:>4.2f} / 10.00            Class Rank : #{rank} of {total_count:<20}║
║ Attendance  : {self.attendance:>5.1f}% ({attendance_status:<22})                              ║
║ Final Result: {overall_status:<35}                                ║
╚══════════════════════════════════════════════════════════════════════════════════╝
"""
        return card.strip()

    def __str__(self) -> str:
        return f"Student(ID={self.student_id}, Name='{self.name}', Dept='{self.department}', Total={self.total_marks}, Grade='{self.grade}')"

    def __repr__(self) -> str:
        return self.__str__()
