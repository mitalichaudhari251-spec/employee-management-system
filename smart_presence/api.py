from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import threading

from services.face_capture import register_student
from services.face_trainer import train_model
from services.attendance_service import start_attendance, stop_attendance
from dotenv import load_dotenv
import os

from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

app = FastAPI(title="Smart Presence API")

# -----------------------------
# Global Attendance Controller
# -----------------------------
attendance_thread = None
attendance_running = False


# -----------------------------
# Request Model
# -----------------------------
class Employee(BaseModel):
    employee_id: str
    name: str


# -----------------------------
# Register Employee
# -----------------------------
@app.post("/register")
def register(employee: Employee):
    try:
        register_student(employee.employee_id, employee.name)
        return {
            "status": "success",
            "message": "Employee registered successfully",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# -----------------------------
# Train Model
# -----------------------------
@app.post("/train")
def train():
    try:
        train_model()
        return {"status": "success", "message": "Model trained successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# -----------------------------
# Start Attendance (Background)
# -----------------------------
@app.post("/attendance/start")
def start_attendance_api():
    global attendance_thread, attendance_running

    if attendance_running:
        return {"status": "warning", "message": "Attendance already running"}

    def run_attendance():
        global attendance_running
        attendance_running = True
        try:
            start_attendance()
        finally:
            attendance_running = False

    attendance_thread = threading.Thread(target=run_attendance)
    attendance_thread.start()

    return {"status": "success", "message": "Attendance started"}

@app.post("/attendance/stop")
def stop_attendance_api():
    stop_attendance()
    return {"status": "success", "message": "Attendance stopped"}


# -----------------------------
# Attendance Status
# -----------------------------
@app.get("/attendance/status")
def attendance_status():
    return {
        "attendance_running": attendance_running
    }


# -----------------------------
# Root Test
# -----------------------------
@app.get("/")
def root():
    return {"message": "Smart Presence API is running 🚀"}


@app.get("/health")
def health():
    return {"ok": True}