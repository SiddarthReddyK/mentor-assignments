import uuid

from fastapi import APIRouter, Depends, HTTPException
from pymysql.err import IntegrityError

from app.database import get_db
from app.schemas import DepartmentIn, DepartmentOut
from app.dependencies import get_current_user, require_roles

router = APIRouter(prefix="/api/departments", tags=["Departments"], dependencies=[Depends(get_current_user)])

SELECT_DEPARTMENT = """
    SELECT d.id, d.name, d.description, COUNT(e.id) AS employee_count
    FROM departments d
    LEFT JOIN employees e ON e.department_id = d.id
"""
GROUP_BY = " GROUP BY d.id, d.name, d.description"


def get_department_or_404(db, department_id: str):
    with db.cursor() as cursor:
        cursor.execute(SELECT_DEPARTMENT + " WHERE d.id = %s" + GROUP_BY, (department_id,))
        row = cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Department not found")
    return row


def name_exists_error():
    return HTTPException(
        status_code=422,
        detail=[{"loc": ["body", "name"], "msg": "Department name already exists"}],
    )


@router.get("", response_model=list[DepartmentOut])
def list_departments(db=Depends(get_db)):
    with db.cursor() as cursor:
        cursor.execute(SELECT_DEPARTMENT + GROUP_BY + " ORDER BY d.name")
        return cursor.fetchall()


@router.get("/{department_id}", response_model=DepartmentOut)
def get_department(department_id: str, db=Depends(get_db)):
    return get_department_or_404(db, department_id)


@router.post("", response_model=DepartmentOut, status_code=201, dependencies=[Depends(require_roles("admin"))])
def create_department(data: DepartmentIn, db=Depends(get_db)):
    department_id = str(uuid.uuid4())
    try:
        with db.cursor() as cursor:
            cursor.execute(
                "INSERT INTO departments (id, name, description) VALUES (%s, %s, %s)",
                (department_id, data.name, data.description),
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise name_exists_error()
    return get_department_or_404(db, department_id)


@router.put("/{department_id}", response_model=DepartmentOut, dependencies=[Depends(require_roles("admin"))])
def update_department(department_id: str, data: DepartmentIn, db=Depends(get_db)):
    get_department_or_404(db, department_id)
    try:
        with db.cursor() as cursor:
            cursor.execute(
                "UPDATE departments SET name = %s, description = %s WHERE id = %s",
                (data.name, data.description, department_id),
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise name_exists_error()
    return get_department_or_404(db, department_id)


@router.delete("/{department_id}", status_code=204, dependencies=[Depends(require_roles("admin"))])
def delete_department(department_id: str, db=Depends(get_db)):
    department = get_department_or_404(db, department_id)
    if department["employee_count"] > 0:
        raise HTTPException(status_code=409, detail="Department still has employees")
    with db.cursor() as cursor:
        cursor.execute("DELETE FROM departments WHERE id = %s", (department_id,))
    db.commit()