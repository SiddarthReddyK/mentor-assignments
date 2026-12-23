import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pymysql.err import IntegrityError

from app.database import get_db
from app.schemas import EmployeeIn, EmployeeOut, EmployeePage
from app.dependencies import get_current_user, require_roles

router = APIRouter(prefix="/api/employees", tags=["Employees"], dependencies=[Depends(get_current_user)])

SELECT_EMPLOYEE = """
    SELECT e.id, e.first_name, e.last_name, e.email, e.phone, e.department_id,
           d.name AS department_name, e.designation, e.salary, e.joining_date,
           e.status, e.profile_image
    FROM employees e
    JOIN departments d ON d.id = e.department_id
"""

SORT_COLUMNS = {"firstName": "e.first_name", "joiningDate": "e.joining_date"}


def clean(row):
    row["salary"] = float(row["salary"])
    return row


def get_employee_or_404(db, employee_id: str):
    with db.cursor() as cursor:
        cursor.execute(SELECT_EMPLOYEE + " WHERE e.id = %s", (employee_id,))
        row = cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return clean(row)


def field_error(field: str, message: str):
    return HTTPException(
        status_code=422,
        detail=[{"loc": ["body", field], "msg": message}],
    )


def check_department(db, department_id: str):
    with db.cursor() as cursor:
        cursor.execute("SELECT id FROM departments WHERE id = %s", (department_id,))
        if cursor.fetchone() is None:
            raise field_error("departmentId", "Department does not exist")


def employee_values(data: EmployeeIn):
    return (
        data.first_name,
        data.last_name,
        data.email,
        data.phone,
        data.department_id,
        data.designation,
        data.salary,
        data.joining_date,
        data.status,
        data.profile_image,
    )


@router.get("", response_model=EmployeePage)
def list_employees(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = None,
    department_id: str | None = Query(None, alias="departmentId"),
    status: Literal["active", "inactive"] | None = None,
    sort_by: Literal["firstName", "joiningDate"] = Query("firstName", alias="sortBy"),
    order: Literal["asc", "desc"] = "asc",
    db=Depends(get_db),
):
    conditions = []
    params = []

    if search:
        conditions.append(
            "(CONCAT(e.first_name, ' ', e.last_name) LIKE %s OR e.email LIKE %s)"
        )
        like = f"%{search}%"
        params += [like, like]
    if department_id:
        conditions.append("e.department_id = %s")
        params.append(department_id)
    if status:
        conditions.append("e.status = %s")
        params.append(status)

    where = (" WHERE " + " AND ".join(conditions)) if conditions else ""

    query = (
        SELECT_EMPLOYEE
        + where
        + f" ORDER BY {SORT_COLUMNS[sort_by]} {order.upper()}, e.id"
        + " LIMIT %s OFFSET %s"
    )

    with db.cursor() as cursor:
        cursor.execute("SELECT COUNT(*) AS total FROM employees e" + where, params)
        total = cursor.fetchone()["total"]

        cursor.execute(query, params + [limit, (page - 1) * limit])
        rows = [clean(row) for row in cursor.fetchall()]

    return {"data": rows, "total": total, "page": page, "limit": limit}


@router.get("/{employee_id}", response_model=EmployeeOut)
def get_employee(employee_id: str, db=Depends(get_db)):
    return get_employee_or_404(db, employee_id)


@router.post("", response_model=EmployeeOut, status_code=201, dependencies=[Depends(require_roles("admin", "hr"))])
def create_employee(data: EmployeeIn, db=Depends(get_db)):
    check_department(db, data.department_id)
    employee_id = str(uuid.uuid4())
    try:
        with db.cursor() as cursor:
            cursor.execute(
                """INSERT INTO employees
                   (id, first_name, last_name, email, phone, department_id,
                    designation, salary, joining_date, status, profile_image)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (employee_id,) + employee_values(data),
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise field_error("email", "Email already exists")
    return get_employee_or_404(db, employee_id)


@router.put("/{employee_id}", response_model=EmployeeOut, dependencies=[Depends(require_roles("admin", "hr"))])
def update_employee(employee_id: str, data: EmployeeIn, db=Depends(get_db)):
    get_employee_or_404(db, employee_id)
    check_department(db, data.department_id)
    try:
        with db.cursor() as cursor:
            cursor.execute(
                """UPDATE employees SET
                   first_name = %s, last_name = %s, email = %s, phone = %s,
                   department_id = %s, designation = %s, salary = %s,
                   joining_date = %s, status = %s, profile_image = %s
                   WHERE id = %s""",
                employee_values(data) + (employee_id,),
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise field_error("email", "Email already exists")
    return get_employee_or_404(db, employee_id)


@router.delete("/{employee_id}", status_code=204, dependencies=[Depends(require_roles("admin", "hr"))])
def delete_employee(employee_id: str, db=Depends(get_db)):
    get_employee_or_404(db, employee_id)
    with db.cursor() as cursor:
        cursor.execute("DELETE FROM employees WHERE id = %s", (employee_id,))
    db.commit()