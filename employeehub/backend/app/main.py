from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import get_db
from app.routers import auth, departments, employees

app = FastAPI(title="EmployeeHub API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(auth.router)
app.include_router(departments.router)
app.include_router(employees.router)



@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/health/db")
def health_db(db=Depends(get_db)):
    with db.cursor() as cursor:
        cursor.execute("SELECT COUNT(*) AS total FROM departments")
        return cursor.fetchone()