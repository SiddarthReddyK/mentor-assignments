from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


# ---------- Departments ----------
class DepartmentIn(CamelModel):
    name: str = Field(min_length=1, max_length=100)
    description: str = Field(default="", max_length=255)


class DepartmentOut(CamelModel):
    id: str
    name: str
    description: str
    employee_count: int


# ---------- Employees ----------
class EmployeeIn(CamelModel):
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    email: EmailStr
    phone: str = Field(pattern=r"^\d{10}$")
    department_id: str = Field(min_length=1)
    designation: str = Field(min_length=1, max_length=100)
    salary: float = Field(gt=0)
    joining_date: date
    status: Literal["active", "inactive"] = "active"
    profile_image: Optional[str] = None


class EmployeeOut(CamelModel):
    id: str
    first_name: str
    last_name: str
    email: str
    phone: str
    department_id: str
    department_name: str
    designation: str
    salary: float
    joining_date: date
    status: Literal["active", "inactive"]
    profile_image: Optional[str] = None


class EmployeePage(CamelModel):
    data: list[EmployeeOut]
    total: int
    page: int
    limit: int