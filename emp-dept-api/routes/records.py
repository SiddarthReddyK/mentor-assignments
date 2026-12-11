import uuid

import pymysql
from fastapi import APIRouter, Body, Depends, HTTPException
from pydantic import ValidationError

from auth import get_current_user
from db import get_connection
from schemas import DeptCreate, DeptUpdate, EmpCreate, EmpUpdate

router = APIRouter(tags=["records"], dependencies=[Depends(get_current_user)])

TABLES = {
    "dept": {
        "schema": DeptCreate,
        "id_col": "dept_id",
        "columns": ["dept_name", "location"],
    },
    "emp": {
        "schema": EmpCreate,
        "id_col": "emp_id",
        "columns": ["name", "email", "salary", "dept_id"],
    },
}
UPDATE_SCHEMAS = {"dept": DeptUpdate, "emp": EmpUpdate}


@router.post("/{table}", status_code=201)
def create_record(table: str, data: dict = Body(...)):
    if table not in TABLES:
        raise HTTPException(status_code=404, detail="Unknown table")
    cfg = TABLES[table]

    try:
        item = cfg["schema"](**data)
    except ValidationError as e:
        raise HTTPException(
            status_code=422, detail=e.errors(include_url=False, include_context=False)
        )

    new_id = str(uuid.uuid4())
    values = item.model_dump()
    cols = [cfg["id_col"]] + cfg["columns"]
    placeholders = ", ".join(["%s"] * len(cols))
    sql = f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({placeholders})"
    params = [new_id] + [values[c] for c in cfg["columns"]]

    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
        conn.commit()
    except pymysql.err.IntegrityError as e:
        if e.args[0] == 1062:
            raise HTTPException(status_code=409, detail="Duplicate value")
        if e.args[0] == 1452:
            raise HTTPException(status_code=400, detail="dept_id does not exist")
        raise HTTPException(status_code=400, detail="Invalid data")
    finally:
        conn.close()

    return {cfg["id_col"]: new_id, **values}

@router.patch("/{table}/{record_id}")
def update_record(table: str, record_id: str, data: dict = Body(...)):
    if table not in TABLES:
        raise HTTPException(status_code=404, detail="Unknown table")
    id_col = TABLES[table]["id_col"]

    try:
        item = UPDATE_SCHEMAS[table](**data)
    except ValidationError as e:
        raise HTTPException(
            status_code=422, detail=e.errors(include_url=False, include_context=False)
        )

    changes = item.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="No fields to update")

    set_clause = ", ".join(f"{col} = %s" for col in changes)
    update_sql = f"UPDATE {table} SET {set_clause} WHERE {id_col} = %s"

    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"SELECT {id_col} FROM {table} WHERE {id_col} = %s", (record_id,)
            )
            if cur.fetchone() is None:
                raise HTTPException(status_code=404, detail="Record not found")
            cur.execute(update_sql, (*changes.values(), record_id))
            cur.execute(f"SELECT * FROM {table} WHERE {id_col} = %s", (record_id,))
            row = cur.fetchone()
        conn.commit()
    except pymysql.err.IntegrityError as e:
        if e.args[0] == 1062:
            raise HTTPException(status_code=409, detail="Duplicate value")
        if e.args[0] == 1452:
            raise HTTPException(status_code=400, detail="dept_id does not exist")
        raise HTTPException(status_code=400, detail="Invalid data")
    finally:
        conn.close()

    return row
