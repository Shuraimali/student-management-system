# EduCore — Student Management System

A full-stack administrative **Student Management System** built with **React.js (Vite)**, **Tailwind CSS**, **Axios**, **React Router**, **Node.js**, **Express.js**, **PostgreSQL**, **Prisma ORM**, **JWT**, and **bcrypt**.

## Features

- **Admin Authentication:** Secure login/logout with `bcrypt` password hashing, signed JWT tokens, and protected React & Express routes.
- **Administrative Dashboard:** KPI summary cards (Total Students, Total Departments, Active Students, Graduated), department distribution breakdown, and recently registered students.
- **Student Management:** Full CRUD (Register, View, Edit, Delete) with live debounced search (by name, student ID, or email), department filtering, and status filtering (`ACTIVE`, `INACTIVE`, `GRADUATED`).
- **Department Management:** Full CRUD with enrolled student counts and safe-delete protection (blocks deleting a department while students are enrolled in it).
- **Responsive UI/UX:** Persistent desktop sidebar, mobile slide-over drawer, sticky top navigation bar, modals, confirmation dialogs, and responsive tables/cards.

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

### 4. Default Seeded Admin Credentials

- **Email:** `admin@sms.edu`
- **Password:** `Admin@123`

## Running Backend Tests

```powershell
cd backend
npm test
```

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/login` | Public | Admin login (returns JWT) |
| `GET` | `/api/auth/me` | Bearer JWT | Get current admin profile |
| `POST` | `/api/auth/logout` | Bearer JWT | Logout endpoint |
| `GET` | `/api/dashboard/stats` | Bearer JWT | Summary KPIs, department breakdown, recent students |
| `GET` | `/api/departments` | Bearer JWT | List departments with student counts |
| `POST` | `/api/departments` | Bearer JWT | Create department |
| `PUT` | `/api/departments/:id` | Bearer JWT | Update department |
| `DELETE` | `/api/departments/:id` | Bearer JWT | Delete department (blocked with `409` if students enrolled) |
| `GET` | `/api/students` | Bearer JWT | List students (`?search=`, `?departmentId=`, `?status=`) |
| `GET` | `/api/students/:id` | Bearer JWT | Get single student |
| `POST` | `/api/students` | Bearer JWT | Register new student |
| `PUT` | `/api/students/:id` | Bearer JWT | Update student |
| `DELETE` | `/api/students/:id` | Bearer JWT | Delete student |
