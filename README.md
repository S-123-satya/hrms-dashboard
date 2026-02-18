# HRMS Lite — Human Resource Management System

A lightweight, full-stack Human Resource Management System for managing employee records and tracking daily attendance.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, React Router |
| **Backend** | Python 3, FastAPI, SQLAlchemy |
| **Database** | MySQL (via PyMySQL) |
| **Styling** | Custom CSS Design System |

## ✨ Features

- **Dashboard** — Summary cards (total employees, present/absent today, attendance rate) and attendance summary table
- **Employee Management** — Add, view, search, and delete employees with full validation
- **Attendance Tracking** — Mark daily attendance (Present/Absent), view records per employee, filter by date range
- **Validation** — Required fields, email format, duplicate employee/attendance detection
- **Error Handling** — Proper HTTP status codes, meaningful error messages, UI error/loading/empty states
- **Responsive** — Works on desktop and tablet viewports

## 📦 Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm
- **MySQL 8.x** running locally on port `3306`

## 🛠️ Setup & Run Locally

### 1. Clone the repository

```bash
git clone <repo-url>
cd hrms
```

### 2. Backend

```bash
cd backend

# Create and activate a virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# (Optional) Configure database URL via environment variable
# Default: mysql+pymysql://root:@localhost:3306/hrms_lite
# set DATABASE_URL=mysql+pymysql://user:password@host:port/dbname

# Start the API server
uvicorn main:app --reload --port 8000
```

The API server starts at **http://localhost:8000**. 
Interactive API docs available at **http://localhost:8000/docs**.

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend starts at **http://localhost:5173**.

## 📁 Project Structure

```
hrms/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # SQLAlchemy engine & session
│   ├── models.py            # ORM models (Employee, Attendance)
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── requirements.txt     # Python dependencies
│   └── routers/
│       ├── employees.py     # Employee CRUD endpoints
│       └── attendance.py    # Attendance endpoints
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Root component with routing
│   │   ├── main.jsx         # React entry point
│   │   ├── index.css        # Global CSS design system
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/           # Page views
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Employees.jsx
│   │   │   └── Attendance.jsx
│   │   └── services/
│   │       └── api.js       # API service layer
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/employees` | List all employees |
| `POST` | `/api/employees` | Add a new employee |
| `GET` | `/api/employees/{id}` | Get one employee |
| `DELETE` | `/api/employees/{id}` | Delete employee + attendance |
| `POST` | `/api/attendance` | Mark attendance |
| `GET` | `/api/attendance/{id}` | Get employee's attendance (supports `?date_from=&date_to=`) |
| `GET` | `/api/attendance/summary` | Attendance totals per employee |
| `GET` | `/api/attendance/today-counts` | Today's present/absent counts |

## ⚠️ Assumptions & Limitations

- Single admin user — no authentication or role-based access
- MySQL must be running and accessible before starting the backend
- The database `hrms_lite` is auto-created on first startup
- No pagination — suitable for small-to-medium datasets
- Leave management, payroll, and advanced HR features are out of scope
