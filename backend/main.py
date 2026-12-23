
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import User
from schemas import RegisterRequest, LoginRequest, TokenResponse
from auth import hash_password, verify_password, create_access_token

from fastapi import status


# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student Lab Dashboard API")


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
    return {"message": "Student Lab Dashboard API is running"}


# Student Registration API
@app.post("/register", response_model=TokenResponse)
def register(user_data: RegisterRequest, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user_data.email.lower()
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email.lower(),
        hashed_password=hash_password(user_data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(new_user.id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": new_user
    }


# Student Login API
@app.post("/login", response_model=TokenResponse)
def login(user_data: LoginRequest, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.email == user_data.email.lower()
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }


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
