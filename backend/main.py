import pymysql
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import engine, DATABASE_URL
from models import Base
from routers import employees, attendance

# ── Ensure MySQL database exists ──────────────────────────────────
def ensure_database_exists():
    """Create the hrms_lite database if it doesn't already exist."""
    try:
        parts = DATABASE_URL.split("/")
        db_name = parts[-1].split("?")[0]
        base_url = "/".join(parts[:-1])

        # Parse connection params from URL
        # Format: mysql+pymysql://user:pass@host:port/db
        url_body = base_url.replace("mysql+pymysql://", "")
        if "@" in url_body:
            creds, host_port = url_body.rsplit("@", 1)
        else:
            creds, host_port = "", url_body

        user = creds.split(":")[0] if creds else "root"
        password = creds.split(":")[1] if ":" in creds else ""
        host = host_port.split(":")[0] if ":" in host_port else "localhost"
        port = int(host_port.split(":")[1]) if ":" in host_port else 3306

        conn = pymysql.connect(host=host, port=port, user=user, password=password)
        cursor = conn.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}`")
        conn.close()
        print(f"✅ Database '{db_name}' is ready")
    except Exception as e:
        print(f"⚠️  Could not auto-create database: {e}")


# ── App setup ─────────────────────────────────────────────────────
app = FastAPI(
    title="HRMS Lite",
    description="Lightweight Human Resource Management System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employees.router)
app.include_router(attendance.router)


@app.on_event("startup")
def on_startup():
    ensure_database_exists()
    Base.metadata.create_all(bind=engine)
    print("✅ All tables created / verified")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all handler for unhandled exceptions."""
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."},
    )


@app.get("/")
def root():
    return {"message": "HRMS Lite API is running", "docs": "/docs"}
