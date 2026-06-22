import cv2
import json
import os
from datetime import datetime
from pymongo import MongoClient

from config import (
    MONGO_URI,
    DATABASE_NAME,
    EMPLOYEE_ATTENDANCE_COLLECTION,
    TRAINER_PATH,
    CASCADE_PATH,
)

from .excel_service import save_to_excel

# ------------------------------------
# Global Control Flag (IMPORTANT)
# ------------------------------------
attendance_active = False


# ------------------------------------
# Start Attendance
# ------------------------------------
def start_attendance():

    global attendance_active
    attendance_active = True

    if not MONGO_URI:
        raise RuntimeError("Smart Presence MONGO_URI is not set")
    client = MongoClient(MONGO_URI)
    db = client[DATABASE_NAME]
    attendance_collection = db[EMPLOYEE_ATTENDANCE_COLLECTION]

    recognizer = cv2.face.LBPHFaceRecognizer_create()
    recognizer.read(TRAINER_PATH)

    labels_path = os.path.join(os.path.dirname(TRAINER_PATH), "labels.json")
    with open(labels_path, "r") as f:
        label_map = json.load(f)

    face_cascade = cv2.CascadeClassifier(CASCADE_PATH)

    cap = cv2.VideoCapture(0)

    print("Attendance system started. Press Q to quit.")

    CONFIDENCE_THRESHOLD = 75
    detection_buffer = {}      # counts detections
    marked_today = set()       # prevents duplicate marking

    today = datetime.now().strftime("%Y-%m-%d")

    while attendance_active:

        ret, frame = cap.read()
        if not ret:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.2,
            minNeighbors=6,
            minSize=(100, 100)
        )

        for (x, y, w, h) in faces:

            face_img = gray[y:y+h, x:x+w]
            face_img = cv2.resize(face_img, (200, 200))
            face_img = cv2.equalizeHist(face_img)

            label, confidence = recognizer.predict(face_img)

            if confidence < CONFIDENCE_THRESHOLD:

                employee_id = label_map.get(str(label), "Unknown")

                # Increase detection count
                detection_buffer[employee_id] = detection_buffer.get(employee_id, 0) + 1

                # Mark only after 5 detections
                if detection_buffer[employee_id] >= 5 and employee_id not in marked_today:

                    time_now = datetime.now().strftime("%H:%M:%S")

                    existing = attendance_collection.find_one({
                        "employee_id": employee_id,
                        "date": today
                    })

                    if not existing:
                        attendance_collection.insert_one({
                            "employee_id": employee_id,
                            "date": today,
                            "time": time_now
                        })

                        save_to_excel(employee_id, today, time_now)

                        print(f"Attendance marked for employee {employee_id}")

                    marked_today.add(employee_id)

                text = f"{employee_id} ({round(confidence,1)})"

            else:
                text = f"Unknown ({round(confidence,1)})"

            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
            cv2.putText(
                frame,
                text,
                (x, y-10),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 0),
                2
            )

        cv2.imshow("Smart Presence - Attendance", frame)

        # Press Q to stop manually
        if cv2.waitKey(1) & 0xFF == ord('q'):
            attendance_active = False

    cap.release()
    cv2.destroyAllWindows()
    print("Attendance system stopped.")


# ------------------------------------
# Stop Attendance (API Control)
# ------------------------------------
def stop_attendance():
    global attendance_active
    attendance_active = False