# EduCore — Student Management System

A full-stack administrative **Student Management System** built with **React.js (Vite)**, **Tailwind CSS**, **Axios**, **React Router**, **Node.js**, **Express.js**, **PostgreSQL**, **Prisma ORM**, **JWT**, and **bcrypt**.

## Features

- **Multi-User Role-Based Authentication:** Admin and Student login/logout, student self-registration (`/register`), `bcrypt` password hashing, signed JWTs with role claims, and role-protected React & Express routes.
- **Administrative Dashboard (Admin):** KPI summary cards (Total Students, Total Departments, Active Students, Graduated), department distribution breakdown, and recently registered students.
- **Student Management (Admin):** Full CRUD with live debounced search (by name, student ID, or email), department/status filtering, and optional portal login creation when registering a student.
- **Student Portal (`/my-profile`):** Logged-in students view their academic status and department info and update personal contact details.
- **Department Management:** Full CRUD for Admins (with safe-delete protection) and read-only department directory for Students.
- **Responsive UI/UX:** Role-aware desktop sidebar, mobile slide-over drawer, sticky top navigation bar, modals, confirmation dialogs, and responsive tables/cards.

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Axios, React Router v7, Lucide Icons
- **Backend:** Node.js, Express.js, Prisma ORM v6, PostgreSQL, JSON Web Tokens (`jsonwebtoken`), `bcrypt`

## Project Structure

```text
student-management-system/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma        # Admin, Department, and Student models
│   │   └── seed.js              # Initial admin, departments, and sample students
│   ├── src/
│   │   ├── app.js               # Express app configuration & routes
│   │   ├── server.js            # HTTP server & graceful shutdown
│   │   ├── config/              # Env configuration & Prisma singleton
│   │   ├── controllers/         # Auth, Dashboard, Department, Student logic
│   │   ├── middleware/          # JWT auth guard & error handler
│   │   ├── routes/              # Express routers
│   │   └── utils/               # AppError, JWT helpers, input validators
│   └── tests/
│       └── api.test.js          # Automated backend API route tests
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/                 # Axios client + auth/dashboard/department/student APIs
        ├── components/          # Reusable UI, layout shell, dashboard, student & dept modals
        ├── context/             # AuthContext for JWT session & user state
        ├── hooks/               # Custom hooks (useDebounce)
        └── pages/               # LoginPage, DashboardPage, StudentsPage, DepartmentsPage
```

## Setup & Running Locally

### 1. Create the PostgreSQL Database

Open **SQL Shell (`psql`)** or **pgAdmin 4** and create the database:

```sql
CREATE DATABASE student_management_db;
```

### 2. Configure & Start the Backend

```powershell
cd backend
npm install
```

Copy `.env.example` to `.env` (if not already present) and set your PostgreSQL password in `DATABASE_URL`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/student_management_db?schema=public"
JWT_SECRET="replace_with_a_long_random_secret_key"
JWT_EXPIRES_IN="1d"
```

Generate the Prisma Client, apply migrations, seed sample data, and start the backend:

```powershell
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3. Configure & Start the Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 4. Default Seeded Portal Accounts

- **Admin:** `admin@sms.edu` / `Admin@123`
- **Student:** `maya.patel@student.sms.edu` / `Student@123`

## Running Backend Tests

```powershell
cd backend
npm test
```

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/login` | Public | Admin/Student login (returns JWT + role) |
| `POST` | `/api/auth/register` | Public | Student self-registration |
| `GET` | `/api/auth/departments` | Public | Department list for sign-up dropdown |
| `GET` | `/api/auth/me` | Bearer JWT | Get current user profile & role |
| `POST` | `/api/auth/logout` | Bearer JWT | Logout endpoint |
| `GET` | `/api/dashboard/stats` | Admin | Summary KPIs, department breakdown, recent students |
| `GET` | `/api/departments` | Admin / Student | List departments with student counts |
| `POST` | `/api/departments` | Admin | Create department |
| `PUT` | `/api/departments/:id` | Admin | Update department |
| `DELETE` | `/api/departments/:id` | Admin | Delete department (blocked with `409` if students enrolled) |
| `GET` | `/api/students/me` | Student | View own student profile |
| `PUT` | `/api/students/me` | Student | Update own personal contact info |
| `GET` | `/api/students` | Admin | List students (`?search=`, `?departmentId=`, `?status=`) |
| `GET` | `/api/students/:id` | Admin | Get single student |
| `POST` | `/api/students` | Admin | Register new student (optionally with portal password) |
| `PUT` | `/api/students/:id` | Admin | Update student |
| `DELETE` | `/api/students/:id` | Admin | Delete student (and linked Student user if any) |
