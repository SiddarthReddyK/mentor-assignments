# EmployeeHub – Employee Management Portal

Frontend for an employee management system (employees, departments, dashboard).
Built as a mentor task to practise real-world React.

## Tech stack

- React + TypeScript, Vite
- Tailwind CSS + shadcn/ui, Lucide icons
- Axios (API), TanStack Query (server state)
- Zustand (client state), React Router
- React Hook Form + Zod (forms and validation)

## Features

- Dashboard: totals, recent employees, employees per department
- Employees: list with search, filters, sorting, server-side pagination, skeletons, empty and error states
- Create, edit, view and delete employees (confirmation modal)
- Departments: full CRUD with employee counts
- Responsive layout with sidebar, dark mode

## Setup

1. `npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev` and open http://localhost:5173

## Environment variables

| Variable      | Meaning                                                           |
| ------------- | ----------------------------------------------------------------- |
| VITE_API_URL  | Backend base URL (default `http://localhost:8000/api`)            |
| VITE_USE_MOCK | `true` uses an in-browser fake backend, `false` uses the real API |

## Project structure

- `components/` layout, common and shadcn UI components
- `pages/` dashboard, employees, departments
- `services/` Axios instance and API calls (`mock.ts` is the fake backend)
- `hooks/` TanStack Query hooks and `useDebounce`
- `store/` Zustand stores (UI and filters)
- `types/` TypeScript types
- `routes/` route definitions

## State management

- Server state (employees, departments): TanStack Query
- Client state (sidebar, theme, filters, selected employee): Zustand

## API documentation

| Method | Endpoint              | Description        |
| ------ | --------------------- | ------------------ |
| GET    | /api/employees        | List employees     |
| GET    | /api/employees/{id}   | Get one employee   |
| POST   | /api/employees        | Create employee    |
| PUT    | /api/employees/{id}   | Update employee    |
| DELETE | /api/employees/{id}   | Delete employee    |
| GET    | /api/departments      | List departments   |
| GET    | /api/departments/{id} | Get one department |
| POST   | /api/departments      | Create department  |
| PUT    | /api/departments/{id} | Update department  |
| DELETE | /api/departments/{id} | Delete department  |

Employee list query parameters:
`page, limit, search, departmentId, status, sortBy (firstName | joiningDate), order (asc | desc)`

The list returns `{ data: Employee[], total, page, limit }`.

## Routes

`/dashboard`, `/employees`, `/employees/create`, `/employees/:id`, `/employees/:id/edit`,
`/departments`, `/departments/create`, `/departments/:id/edit`

## Login and roles

Add `JWT_SECRET` to `backend/.env`. Generate one with:

    python -c "import secrets; print(secrets.token_hex(32))"

Create the first admin (inside `backend`):

    python create_admin.py

The admin creates other users with `POST /api/auth/users` in `/docs`.

| Role     | Access                     |
| -------- | -------------------------- |
| admin    | everything                 |
| hr       | view all, manage employees |
| employee | view only                  |

## Known limitation

The `employee` role can still see salaries on the details page.
