from pydantic import BaseModel, EmailStr, field_validator
from datetime import date, datetime
from typing import Optional
from enum import Enum


class AttendanceStatusEnum(str, Enum):
    Present = "Present"
    Absent = "Absent"


# ── Employee Schemas ──────────────────────────────────────────────

class EmployeeCreate(BaseModel):
    employee_id: str
    full_name: str
    email: EmailStr
    department: str

    @field_validator("employee_id", "full_name", "department")
    @classmethod
    def not_empty(cls, v: str, info) -> str:
        if not v or not v.strip():
            raise ValueError(f"{info.field_name} must not be empty")
        return v.strip()

    @field_validator("employee_id")
    @classmethod
    def employee_id_format(cls, v: str) -> str:
        v = v.strip()
        if len(v) > 50:
            raise ValueError("Employee ID must be 50 characters or fewer")
        return v


class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    email: str
    department: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Attendance Schemas ────────────────────────────────────────────

class AttendanceCreate(BaseModel):
    employee_id: str
    date: date
    status: AttendanceStatusEnum

    @field_validator("employee_id")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("employee_id must not be empty")
        return v.strip()


class AttendanceResponse(BaseModel):
    id: int
    employee_id: str
    date: date
    status: AttendanceStatusEnum
    employee_name: Optional[str] = None

    model_config = {"from_attributes": True}


class AttendanceSummaryItem(BaseModel):
    employee_id: str
    full_name: str
    department: str
    total_present: int
    total_absent: int
