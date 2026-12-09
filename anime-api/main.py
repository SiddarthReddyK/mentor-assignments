import math
import os
import pymysql
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query

load_dotenv()
app = FastAPI()

PAGE_SIZE = 10

def get_connection():
    return pymysql.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        cursorclass=pymysql.cursors.DictCursor,
    )

@app.get("/animes/all")
def get_all_animes():
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM animes ORDER BY id")
            rows = cursor.fetchall()
    finally:
        conn.close()

    return {"total_records": len(rows), "data":rows}

@app.get("/animes")
def get_animes(page: int = Query(1, ge=1)):
    offset = (page - 1) * PAGE_SIZE

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) AS total FROM animes")
            total = cursor.fetchone()["total"]

            cursor.execute(
                "SELECT * FROM animes ORDER BY id LIMIT %s OFFSET %s",
                (PAGE_SIZE, offset),
            )
            rows = cursor.fetchall()
    finally:
        conn.close()

    total_pages = math.ceil(total/PAGE_SIZE)
    if page > total_pages:
        raise HTTPException(status_code=404, detail="Page not found")

    return {
        "page": page,
        "page_size": PAGE_SIZE,
        "total_records": total,
        "total_pages": total_pages,
        "data": rows,
    }
