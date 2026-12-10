# Anime API

A small REST API built with FastAPI that serves anime data stored in a MySQL database.

## What it does

- Stores 300 anime records in MySQL (database `anime_db`, table `animes`).
- Loads the data from a CSV file into the table with a Python script.
- Exposes GET endpoints to read all records, or to read them page by page with a size you choose.

## Tech used

- Python, FastAPI, Uvicorn
- MySQL and MySQL Workbench
- PyMySQL (connects Python to MySQL)
- python-dotenv (loads the database settings from a `.env` file)

## Endpoints

| Method | Path                     | What it returns                                                           |
| ------ | ------------------------ | ------------------------------------------------------------------------- |
| GET    | `/animes/all`            | All 300 records and the total count                                       |
| GET    | `/animes?page=N&limit=M` | Page N with M records per page. `limit` is optional (default 10, max 100) |

The paginated response also includes `page`, `page_size`, `total_records` and `total_pages`.

**Errors**

- `404` if the page number is past the last page.
- `422` if `page` or `limit` is invalid (for example `limit=0` or `limit=500`).

## How to run

1. Activate the virtual environment.
2. Install the packages:
   `pip install fastapi uvicorn pymysql cryptography python-dotenv`
3. Make sure MySQL is running and `anime_db` has the `animes` table filled.
4. Create a `.env` file in the `anime-api` folder with your own values (never commit it):
   ```
   DB_HOST=localhost
   DB_USER=your_user
   DB_PASSWORD=your_password
   DB_NAME=anime_db
   ```
5. Start the server from the `anime-api` folder:
   `uvicorn main:app --reload`
6. Open `http://127.0.0.1:8000/docs` to try the endpoints.

## Notes

- The 300 anime records were first collected with a Python script, which saved them as a CSV file.
- A second Python script then read that CSV and inserted the rows into the `animes` table in the `anime_db` database.
- The API reads from that table, so the data is stored in MySQL and stays there when the server restarts.
- Pagination skips `(page - 1) * limit` rows and then fetches `limit` rows, using a parameterized SQL query.
