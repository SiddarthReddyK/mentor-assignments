from fastapi import APIRouter, Depends, HTTPException, Query

from auth import get_current_user
from db import get_connection

router = APIRouter(tags=["queries"], dependencies=[Depends(get_current_user)])


def fetch_all(sql, params=()):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.fetchall()
    finally:
        conn.close()


def fetch_one(sql, params=()):
    rows = fetch_all(sql, params)
    return rows[0] if rows else None


def paged(page, limit, count_sql, data_sql, params=()):
    total = fetch_one(count_sql, params)["total"]
    offset = (page - 1) * limit
    rows = fetch_all(data_sql + " LIMIT %s OFFSET %s", (*params, limit, offset))
    return {"page": page, "limit": limit, "total": total, "data": rows}


EMP_JOIN = (
    "SELECT e.emp_id, e.name, e.email, e.salary, e.dept_id, "
    "d.dept_name, d.location, e.created_at "
    "FROM emp e JOIN dept d ON e.dept_id = d.dept_id"
)


@router.get("/dept")
def list_depts(page: int = Query(1, ge=1), limit: int = Query(10, ge=1, le=100)):
    return paged(
        page,
        limit,
        "SELECT COUNT(*) AS total FROM dept",
        "SELECT * FROM dept ORDER BY created_at, dept_id",
    )


@router.get("/emp")
def list_emps(page: int = Query(1, ge=1), limit: int = Query(10, ge=1, le=100)):
    return paged(
        page,
        limit,
        "SELECT COUNT(*) AS total FROM emp",
        EMP_JOIN + " ORDER BY e.created_at, e.emp_id",
    )


@router.get("/emp/{emp_id}")
def get_emp(emp_id: str):
    row = fetch_one(EMP_JOIN + " WHERE e.emp_id = %s", (emp_id,))
    if row is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return row


@router.get("/dept/{dept_id}/employees")
def employees_of_dept(
    dept_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
):
    dept = fetch_one("SELECT * FROM dept WHERE dept_id = %s", (dept_id,))
    if dept is None:
        raise HTTPException(status_code=404, detail="Department not found")
    result = paged(
        page,
        limit,
        "SELECT COUNT(*) AS total FROM emp WHERE dept_id = %s",
        EMP_JOIN + " WHERE e.dept_id = %s ORDER BY e.created_at, e.emp_id",
        (dept_id,),
    )
    return {"dept": dept, **result}


@router.get("/dept-employees")
def all_dept_employees(
    page: int = Query(1, ge=1), limit: int = Query(10, ge=1, le=100)
):
    return paged(
        page,
        limit,
        "SELECT COUNT(*) AS total FROM dept d "
        "LEFT JOIN emp e ON e.dept_id = d.dept_id",
        "SELECT d.dept_id, d.dept_name, d.location, "
        "e.emp_id, e.name, e.email, e.salary "
        "FROM dept d LEFT JOIN emp e ON e.dept_id = d.dept_id "
        "ORDER BY d.created_at, d.dept_id, e.created_at, e.emp_id",
    )