# Student Management System (Python 3.12+)

A complete, production-quality, beginner-friendly CRUD-based **Student Management System** built in Python with JSON file storage, object-oriented programming (OOP), robust validation, grade calculation, analytics, and an interactive ANSI-colored terminal console interface.

---

## 📌 Table of Contents
- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Folder Structure](#folder-structure)
- [Student Attributes](#student-attributes)
- [Grade & Evaluation System](#grade--evaluation-system)
- [Installation & Requirements](#installation--requirements)
- [How to Run](#how-to-run)
- [Admin Authentication & Security](#admin-authentication--security)
- [Sample Input & Output](#sample-input--output)
- [Testing & Validation Rules](#testing--validation-rules)
- [Future Enhancements](#future-enhancements)
- [License](#license)

---

## 📖 Project Overview

The **Student Management System** provides educational administrators, teachers, and staff with a streamlined command-line tool to manage student academic and demographic data. 

Built using pure standard Python (no third-party pip dependencies required), it demonstrates best-practice software engineering:
1. **Object-Oriented Programming (OOP)**: Clear encapsulation via `Student` class and `DatabaseManager` class.
2. **Persistent Storage**: Real-time synchronization with `students.json`.
3. **Data Integrity & Validation**: Strict regex and logical checks for email, phone numbers, marks (0-100), age (16-35), unique IDs, and dates.
4. **Resilient Error Handling**: Graceful exception catching across all file I/O and user interactions.
5. **Academic Analysis**: Automated calculation of Total Marks, Percentage, Grade (O, A+, A, B+, B, C, F), CGPA, Ranks, Department Statistics, and Subject Analysis.

---

## 🚀 Key Features

### 1. Core CRUD Operations
- **Add Student**: Comprehensive record intake with real-time field validation.
- **Display All Students**: Paginated, formatted ASCII tables with color highlights.
- **Search Records**: Search by Student ID or Name (case-insensitive substring match).
- **Update Student**: Modify personal info, contact info, attendance, or subject marks with automatic recalculation of grades and ranks.
- **Delete Student**: Safe deletion with confirmation prompt.

### 2. Academic & Performance Analytics
- **Total Marks & Percentage Calculation**: Auto-computed for 5 subjects (Tamil, English, Maths, Science, Social).
- **Grade & CGPA Assignment**: 10-point scale grading with performance remarks.
- **Find Topper & Lowest Scorer**: Overall and department-specific rankings.
- **Department-wise & Grade-wise Grouping**: Filter and aggregate students.
- **Marks & Subject Analysis**: Class averages, highest/lowest scores per subject, pass percentage, and attendance alerts.
- **Student Printable Report Card**: Formatted ASCII academic report card suitable for printing or saving to text.

### 3. Data Sorting & Filters
- Sort by **Name** (Alphabetical A-Z / Z-A)
- Sort by **Total Marks** (High to Low / Low to High)
- Sort by **Percentage** / **CGPA**
- Filter by Department, Academic Year, Gender, Blood Group, or Grade

### 4. Backup, Restore & Data Portability
- **Automated Backup**: Creates timestamped backup snapshots in `backups/` directory.
- **Database Restore**: Restores previous states from selected backup files.
- **Export Data**: Export student records to CSV (`students_export.csv`) or formatted TXT.
- **Import Data**: Bulk import records from external JSON/CSV files with duplicate detection.

### 5. Security & Administration (Bonus)
- **Admin Login System**: Secure password protection for critical actions.
- **Password Recovery**: Security question mechanism for resetting forgotten admin passwords.
- **Colored Terminal UX**: ANSI color-coded menus, tables, success banners, warning prompts, and error notices.

---

## 📂 Folder Structure

```text
Student_Management_System/
│
├── main.py              # Application entry point & main event loop
├── student.py           # Student model class with getters, setters & calculations
├── database.py          # DatabaseManager class for JSON I/O, backup & restore
├── menu.py              # Console menus, ASCII banners & ANSI color handlers
├── utils.py             # Validation helpers, input cleaners & table formatters
├── students.json        # Persistent JSON data store
├── requirements.txt     # Dependency descriptor (Standard library only)
└── README.md            # Comprehensive documentation & user guide
```

---

## 🎓 Student Attributes

Every student record maintains 22 distinct attributes:

| # | Attribute | Type | Validation / Constraints |
|---|-----------|------|--------------------------|
| 1 | `student_id` | String | Unique, e.g. `STU101` or `2024CS01` |
| 2 | `name` | String | Non-empty, Alphabets & spaces only |
| 3 | `age` | Integer | 16 to 35 years |
| 4 | `gender` | String | Male / Female / Other |
| 5 | `department` | String | CSE, ECE, EEE, MECH, CIVIL, IT, AI&DS, etc. |
| 6 | `year` | Integer | 1 to 4 |
| 7 | `phone` | String | Exactly 10 digits (e.g., `9876543210`) |
| 8 | `email` | String | Valid RFC email pattern (e.g., `name@univ.edu`) |
| 9 | `address` | String | Residential address |
| 10| `dob` | String | `YYYY-MM-DD` format |
| 11| `blood_group` | String | `A+`, `A-`, `B+`, `B-`, `O+`, `O-`, `AB+`, `AB-` |
| 12| `parent_name` | String | Non-empty parent/guardian name |
| 13| `parent_phone`| String | Exactly 10 digits |
| 14| `tamil` | Float | Marks between 0 and 100 |
| 15| `english` | Float | Marks between 0 and 100 |
| 16| `maths` | Float | Marks between 0 and 100 |
| 17| `science` | Float | Marks between 0 and 100 |
| 18| `social` | Float | Marks between 0 and 100 |
| 19| `total_marks` | Float | Sum of 5 subjects (Max: 500) |
| 20| `percentage` | Float | `(Total / 500) * 100` |
| 21| `grade` | String | Computed based on Percentage & Pass rule |
| 22| `attendance` | Float | Attendance percentage (0.0 to 100.0%) |

---

## 📊 Grade & Evaluation System

A student passes if they score $\ge 35$ in **each** subject.

| Percentage Range | Grade | Description | Grade Point |
|------------------|-------|-------------|-------------|
| 90% – 100% | **O** (Outstanding) | Exceptional mastery | 10.0 |
| 80% – 89.99% | **A+** (Excellent) | High achievement | 9.0 |
| 70% – 79.99% | **A** (Very Good) | Above average mastery | 8.0 |
| 60% – 69.99% | **B+** (Good) | Commendable performance | 7.0 |
| 50% – 59.99% | **B** (Average) | Satisfactory | 6.0 |
| 35% – 49.99% | **C** (Pass) | Minimum passing threshold | 5.0 |
| Below 35% or any subject < 35 | **F** (Fail) | Needs reappearance | 0.0 |

---

## 💻 Installation & Requirements

### System Requirements
- Python 3.10, 3.11, 3.12, or newer.
- Operating System: Windows, macOS, or Linux.
- Terminal supporting UTF-8 and standard ANSI escape codes.

### Setup Instructions
1. Clone or download this project directory:
   ```bash
   cd Student_Management_System
   ```
2. Verify Python version:
   ```bash
   python3 --version
   ```
3. (Optional) Check requirements:
   ```bash
   pip install -r requirements.txt
   ```
   *(Note: The system uses built-in Python modules `json`, `os`, `sys`, `re`, `datetime`, `shutil`, `csv`, and `hashlib`, so no external packages are needed.)*

---

## 🏃 How to Run

Execute the main file with Python 3:

```bash
python3 main.py
```

On Windows:
```cmd
python main.py
```

---

## 🔐 Admin Authentication & Security

- **Default Admin Password**: `admin123`
- **Security Question**: *"What is the primary programming language of this system?"* (Default answer: `python`)
- Features protected under Admin Authentication:
  - Database Backup & Restore
  - Change Admin Password
  - Bulk Data Import & Clear Records

---

## 🖥️ Sample Input & Output

### 1. Main Navigation Menu
```text
========================================================================
                      STUDENT MANAGEMENT SYSTEM                         
========================================================================
 [1]  ➕ Add New Student               [12] 🔤 Sort Students by Name
 [2]  📋 Display All Students          [13] 🎯 Sort Students by Marks
 [3]  🔍 Search Student by ID          [14] 📈 Sort Students by Percentage
 [4]  🔎 Search Student by Name        [15] 🏢 Department-wise Students
 [5]  ✏️  Update Student Record         [16] 🏆 Grade-wise Students
 [6]  🗑️  Delete Student Record         [17] 💾 Backup Database
 [7]  👥 View Total Students Count     [18] 🔄 Restore Database
 [8]  🥇 Find Topper Student           [19] 📤 Export Student Data (CSV)
 [9]  📉 Find Lowest Scorer            [20] 📥 Import Student Data (JSON)
 [10] 🗂️  Generate Student Report Card  [21] 📊 Department & Marks Analytics
 [11] ⚙️  Admin Settings & Password    [0]  🚪 Exit Application
========================================================================
 Enter your choice (0-21): 1
```

### 2. Sample Student Report Card Output
```text
╔══════════════════════════════════════════════════════════════════════╗
║                     ACADEMIC PROGRESS REPORT CARD                    ║
╠══════════════════════════════════════════════════════════════════════╣
║ Student ID : STU101                Department : Computer Science    ║
║ Name       : Rahul Sharma          Academic Yr: Year 3              ║
║ DOB        : 2004-05-14            Blood Group: B+                  ║
║ Email      : rahul.s@univ.edu      Phone      : 9876543210          ║
║ Attendance : 94.5% (Regular)       Rank       : 1 of 48             ║
╠══════════════════════════════════════════════════════════════════════╣
║ Subject               Max Marks      Marks Obtained      Status      ║
╟──────────────────────────────────────────────────────────────────────╢
║ Tamil                    100               92.0           PASS       ║
║ English                  100               88.5           PASS       ║
║ Mathematics              100               98.0           PASS       ║
║ Science                  100               95.0           PASS       ║
║ Social Science           100               91.5           PASS       ║
╠══════════════════════════════════════════════════════════════════════╣
║ Total Marks : 465.0 / 500                                            ║
║ Percentage  : 93.00%               Grade : O (Outstanding)          ║
║ CGPA        : 9.3 / 10.0           Result: PASSED IN FIRST CLASS     ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

## 🛡️ Testing & Validation Rules

- **ID Uniqueness**: Duplicate IDs are rejected immediately with a clear prompt.
- **Phone Validation**: Exactly 10 digits (`^\d{10}$`), rejecting alphabets or wrong lengths.
- **Email Validation**: Strict standard regex (`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`).
- **Marks Range**: Must be numerical values between `0.0` and `100.0`.
- **Date Format**: Validated against `YYYY-MM-DD` and checks for realistic birth years.
- **Graceful Interruptions**: `KeyboardInterrupt` (`Ctrl+C`) and `EOFError` are handled cleanly without unhandled stack traces.

---

## 🔮 Future Enhancements
- Web-based REST API interface using FastAPI / Flask.
- Graphical Desktop GUI using Tkinter or PyQt.
- PDF generation with digital signature integration.
- SMS / Email automated notification service for parent alerts.

---

## 📄 License
This project is open-source and released under the **MIT License**. Free for educational, personal, and commercial study.
