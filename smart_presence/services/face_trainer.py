import cv2
import os
import json
import numpy as np
from config import DATASET_PATH, TRAINER_PATH

def train_model():

    recognizer = cv2.face.LBPHFaceRecognizer_create(
        radius=2,
        neighbors=8,
        grid_x=8,
        grid_y=8
    )

    faces = []
    labels = []

    label_map = {}
    current_label = 0

    if not os.path.exists(DATASET_PATH):
        print("Dataset folder not found.")
        return

    for student_id in os.listdir(DATASET_PATH):

        student_path = os.path.join(DATASET_PATH, student_id)

        if not os.path.isdir(student_path):
            continue

        image_files = os.listdir(student_path)

        if len(image_files) < 10:
            print(f"Not enough images for {student_id}. Minimum 10 required.")
            continue

        print(f"Processing student: {student_id}")

        label_map[current_label] = student_id

        for image_name in image_files:

            image_path = os.path.join(student_path, image_name)

            img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)

            if img is None:
                print(f"Skipping corrupted image: {image_name}")
                continue

            # 🔥 Improve image quality
            img = cv2.resize(img, (200, 200))
            img = cv2.equalizeHist(img)

            faces.append(img)
            labels.append(current_label)

        current_label += 1

    if len(faces) == 0:
        print("No valid training data found.")
        return

    print(f"Total faces collected: {len(faces)}")
    print("Training model...")

    recognizer.train(faces, np.array(labels))

    # Ensure trainer folder exists
    trainer_dir = os.path.dirname(TRAINER_PATH)
    if not os.path.exists(trainer_dir):
        os.makedirs(trainer_dir)

    recognizer.save(TRAINER_PATH)

    # Save label mapping
    labels_path = os.path.join(trainer_dir, "labels.json")
    with open(labels_path, "w") as f:
        json.dump(label_map, f)

    print("Model trained successfully.")
    print("Trainer file saved at:", TRAINER_PATH)
    print("Labels saved at:", labels_path)