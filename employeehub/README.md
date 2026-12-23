# EmployeeHub - Employee Management Portal

Full-stack app to manage employees and departments.

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind, shadcn/ui, Axios, TanStack Query, Zustand, React Router, React Hook Form, Zod
- Backend: FastAPI, MySQL (pymysql), Pydantic

## Features

- Dashboard with employee and department stats
- Employee CRUD with search, filters, sorting and server-side pagination
- Department CRUD with employee counts
- Validation and error messages, responsive UI, dark mode

## Setup

### Database

Run `backend/schema.sql` in MySQL.

### Backend

    cd backend
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    # copy .env.example to .env and set your MySQL password
    uvicorn app.main:app --reload --port 8000

### Frontend

Create `frontend/.env`:

    VITE_API_URL=http://localhost:8000/api
    VITE_USE_MOCK=false

Then:

    cd frontend
    npm install
    npm run dev

## API documentation

Interactive docs: http://localhost:8000/docs

- `GET, POST /api/employees`
- `GET, PUT, DELETE /api/employees/{id}`
- `GET, POST /api/departments`
- `GET, PUT, DELETE /api/departments/{id}`

Employee list parameters: `page, limit, search, departmentId, status, sortBy, order`
