
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Student Lab Analytics API")

# Allow React frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sample student data
students = [
    {"id": 1, "name": "Hema", "department": "IT", "status": "Active"},
    {"id": 2, "name": "Ansley", "department": "CSE", "status": "Active"},
    {"id": 3, "name": "Asrah", "department": "IT", "status": "Inactive"},
    {"id": 4, "name": "Princy", "department": "MECH", "status": "Active"},
    {"id": 5, "name": "Rachel", "department": "EEE", "status": "Inactive"},
    {"id": 6, "name": "Harini", "department": "CSE", "status": "Active"},
    {"id": 7, "name": "Viji", "department": "IT", "status": "Active"},
    {"id": 8, "name": "Kency", "department": "IT", "status": "Inactive"},
    {"id": 9, "name": "Jenissa", "department": "ECE", "status": "Active"},
    {"id": 10, "name": "Keerthana", "department": "CSE", "status": "Active"},
]


# Home API
@app.get("/")
def home():
    return {"message": "Student Lab Analytics API is running"}


# Get all students
@app.get("/students")
def get_students():
    return students


# Get student statistics
@app.get("/students/stats")
def get_student_stats():
    total = len(students)
    active = sum(1 for s in students if s["status"] == "Active")
    inactive = total - active

    return {
        "total_students": total,
        "active_students": active,
        "inactive_students": inactive
    }


# Department-wise student distribution
@app.get("/students/departments")
def get_department_stats():
    departments = {}

    for student in students:
        dept = student["department"]
        departments[dept] = departments.get(dept, 0) + 1

    return [
        {"department": dept, "count": count}
        for dept, count in departments.items()
    ]


# Filter students by department and status
@app.get("/students/filter")
def filter_students(
    department: str = "All",
    status: str = "All"
):
    result = students

    if department != "All":
        result = [
            s for s in result
            if s["department"].lower() == department.lower()
        ]

    if status != "All":
        result = [
            s for s in result
            if s["status"].lower() == status.lower()
        ]

    return result
