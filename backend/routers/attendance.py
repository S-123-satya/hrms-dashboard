from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import date

from database import get_db
from models import Employee, Attendance, AttendanceStatus
from schemas import AttendanceCreate, AttendanceResponse, AttendanceSummaryItem

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


@router.get("/summary", response_model=List[AttendanceSummaryItem])
def attendance_summary(db: Session = Depends(get_db)):
    """Return present/absent totals for every employee."""
    employees = db.query(Employee).all()
    result = []

    for emp in employees:
        present = (
            db.query(func.count(Attendance.id))
            .filter(
                Attendance.employee_id == emp.employee_id,
                Attendance.status == AttendanceStatus.Present,
            )
            .scalar()
        )
        absent = (
            db.query(func.count(Attendance.id))
            .filter(
                Attendance.employee_id == emp.employee_id,
                Attendance.status == AttendanceStatus.Absent,
            )
            .scalar()
        )
        result.append(
            AttendanceSummaryItem(
                employee_id=emp.employee_id,
                full_name=emp.full_name,
                department=emp.department,
                total_present=present,
                total_absent=absent,
            )
        )

    return result


@router.get("/today-counts")
def today_counts(db: Session = Depends(get_db)):
    """Return counts of present / absent employees for today."""
    today = date.today()
    present = (
        db.query(func.count(Attendance.id))
        .filter(Attendance.date == today, Attendance.status == AttendanceStatus.Present)
        .scalar()
    )
    absent = (
        db.query(func.count(Attendance.id))
        .filter(Attendance.date == today, Attendance.status == AttendanceStatus.Absent)
        .scalar()
    )
    total_employees = db.query(func.count(Employee.id)).scalar()
    return {
        "date": str(today),
        "total_employees": total_employees,
        "present_today": present,
        "absent_today": absent,
    }


@router.get("/{employee_id}", response_model=List[AttendanceResponse])
def get_attendance(
    employee_id: str,
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
    db: Session = Depends(get_db),
):
    """Get attendance records for an employee, optionally filtered by date range."""
    # Verify employee exists
    emp = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{employee_id}' not found",
        )

    query = db.query(Attendance).filter(Attendance.employee_id == employee_id)

    if date_from:
        query = query.filter(Attendance.date >= date_from)
    if date_to:
        query = query.filter(Attendance.date <= date_to)

    records = query.order_by(Attendance.date.desc()).all()

    # Attach employee name to each record
    result = []
    for r in records:
        resp = AttendanceResponse(
            id=r.id,
            employee_id=r.employee_id,
            date=r.date,
            status=r.status,
            employee_name=emp.full_name,
        )
        result.append(resp)

    return result


@router.post("", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
def mark_attendance(payload: AttendanceCreate, db: Session = Depends(get_db)):
    """Mark attendance for an employee on a specific date."""
    # Verify employee exists
    emp = db.query(Employee).filter(Employee.employee_id == payload.employee_id).first()
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{payload.employee_id}' not found",
        )

    # Check for duplicate attendance record
    existing = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == payload.employee_id,
            Attendance.date == payload.date,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Attendance for '{payload.employee_id}' on {payload.date} already exists",
        )

    record = Attendance(**payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)

    return AttendanceResponse(
        id=record.id,
        employee_id=record.employee_id,
        date=record.date,
        status=record.status,
        employee_name=emp.full_name,
    )
