import cv2
import os
from pymongo import MongoClient
from config import (
    DATASET_PATH,
    CASCADE_PATH,
    MONGO_URI,
    DATABASE_NAME,
    EMPLOYEE_COLLECTION,
)

cap = cv2.VideoCapture(0)

if not cap.isOpened():
    raise RuntimeError("Camera not accessible")

def register_student(employee_id, name):

    # Connect to MongoDB
    if not MONGO_URI:
        raise RuntimeError("Smart Presence MONGO_URI is not set")
    client = MongoClient(MONGO_URI)
    db = client[DATABASE_NAME]
    employee_collection = db[EMPLOYEE_COLLECTION]

    # Check if already registered in DB
    existing_employee = employee_collection.find_one({"employee_id": employee_id})
    if existing_employee:
        print("Employee already registered in database.")
        return

    employee_path = os.path.join(DATASET_PATH, employee_id)

    if os.path.exists(employee_path):
        print("Employee dataset already exists.")
        return

    os.makedirs(employee_path)

    face_cascade = cv2.CascadeClassifier(CASCADE_PATH)
    cap = cv2.VideoCapture(0)

    print("Capturing 25 face samples for employee. Look in different directions.")
    count = 0

    while True:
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

            count += 1

            file_path = os.path.join(employee_path, f"{count}.jpg")
            cv2.imwrite(file_path, face_img)

            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)

            cv2.putText(frame, f"Images Captured: {count}/25",
                        (10, 30),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.8,
                        (0, 255, 0),
                        2)

            cv2.imshow("Face Capture", frame)

            cv2.waitKey(200)

            if count >= 25:
                break

        cv2.imshow("Face Capture", frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

        if count >= 25:
            break

    cap.release()
    cv2.destroyAllWindows()

    # Save employee info in MongoDB
    employee_collection.insert_one({
        "employee_id": employee_id,
        "name": name,
    })

    print("Employee registered successfully.")