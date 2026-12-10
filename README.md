# Anime API

A small REST API built with FastAPI that serves anime data stored in a MySQL database.

## What it does

- Stores 300 anime records in MySQL (database `anime_db`, table `animes`).
- Loads the data from a CSV file into the table with a Python script.
- Exposes GET endpoints to read the data.

## Tech used

- Python, FastAPI, Uvicorn
- MySQL and MySQL Workbench
- PyMySQL (connects Python to MySQL)

## Endpoints

| Method | Path             | What it returns                       |
| ------ | ---------------- | ------------------------------------- |
| GET    | `/animes/all`    | All 300 records                       |
| GET    | `/animes?page=N` | 10 records per page (page 1, 2, 3...) |

## How to run

1. Activate the virtual environment.
2. Install the packages:
   `pip install fastapi uvicorn pymysql cryptography`
3. Make sure MySQL is running and `anime_db` has the `animes` table filled.
4. Add your own MySQL connection details (host, user, password) in `main.py`. Don't commit real passwords.
5. Start the server from the `anime-api` folder:
   `uvicorn main:app --reload`
6. Open `http://127.0.0.1:8000/docs` to try the endpoints.

## Notes

- The Workbench import wizard wasn't available, so the CSV was imported with a Python script instead.
- Pagination works by fetching 10 rows at a time for the requested page number.

## Still to do

- POST API: read a `.txt` file and extract data.
- POST API: send an email to a given address.
- POST API: send file content as an email.
