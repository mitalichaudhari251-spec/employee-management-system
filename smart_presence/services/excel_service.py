import os
import pandas as pd
from config import EXPORT_PATH


def save_to_excel(employee_id, date, time):
    print("Excel function triggered")


    if not os.path.exists(EXPORT_PATH):
        os.makedirs(EXPORT_PATH)

    file_path = os.path.join(EXPORT_PATH, "attendance.xlsx")

    data = {
        "Employee ID": [employee_id],
        "Date": [date],
        "Time": [time],
    }

    new_df = pd.DataFrame(data)

    if os.path.exists(file_path):
        existing_df = pd.read_excel(file_path)
        final_df = pd.concat([existing_df, new_df], ignore_index=True)
    else:
        final_df = new_df

    final_df.to_excel(file_path, index=False)

    print("Excel saved successfully at:", file_path)