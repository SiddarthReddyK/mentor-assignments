import csv
import os
import pymysql
from dotenv import load_dotenv

load_dotenv()

conn = pymysql.connect(
    host=os.getenv("DB_HOST"),
    user=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    database=os.getenv("DB_NAME"),
)

try:
    with open("animes.csv", newline="") as f:
        reader = csv.reader(f)
        next(reader)
        rows = [tuple(row) for row in reader]

    with conn.cursor() as cursor:
        cursor.executemany(
            "INSERT INTO animes (id, title, genre, studio, release_year, episodes, rating) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s)",
            rows,
        )
    conn.commit()
    print(f"Inserted {len(rows)} rows")
finally:
    conn.close()