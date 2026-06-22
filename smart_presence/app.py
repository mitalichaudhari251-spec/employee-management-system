from services.face_capture import register_student
from services.face_trainer import train_model
from services.attendance_service import start_attendance


def main():
    print("====== SMART PRESENCE SYSTEM (EMPLOYEE MODE) ======")
    print("1. Register Employee")
    print("2. Train Model")
    print("3. Start Attendance")
    print("4. Exit")

    choice = input("Enter your choice: ")

    if choice == "1":
        employee_id = input("Enter Employee ID: ")
        name = input("Enter Employee Name: ")
        register_student(employee_id, name)

    elif choice == "2":
        train_model()

    elif choice == "3":
        start_attendance()

    elif choice == "4":
        print("Exiting...")
    else:
        print("Invalid Choice")


if __name__ == "__main__":
    main()
