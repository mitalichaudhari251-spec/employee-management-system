import os
from dotenv import load_dotenv

load_dotenv()


BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Use env vars so this can integrate with the main project.
# Defaults to the main project's MONGO_URI if provided.
MONGO_URI = os.getenv("SMART_PRESENCE_MONGO_URI") or os.getenv("MONGO_URI") or ""

# Separate logical DB for AI attendance (can still live in same cluster)
DATABASE_NAME = os.getenv("SMART_PRESENCE_DB_NAME", "EMS_AI")

# Collections tuned for EMPLOYEE-based attendance
EMPLOYEE_COLLECTION = "employees"
EMPLOYEE_ATTENDANCE_COLLECTION = "employee_attendance"

DATASET_PATH = os.path.join(BASE_DIR, "dataset")
TRAINER_PATH = os.path.join(BASE_DIR, "trainer", "trainer.yml")
CASCADE_PATH = os.path.join(BASE_DIR, "models", "haarcascade_frontalface_default.xml")
EXPORT_PATH = os.path.join(BASE_DIR, "exports")

print("Mongo URI:", MONGO_URI)