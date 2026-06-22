from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
from config import MONGO_URI, DATABASE_NAME


def get_database():
    try:
        if not MONGO_URI:
            print("MONGO_URI is not set for Smart Presence")
            return None
        client = MongoClient(MONGO_URI)

        client.admin.command('ping')
        print("Successfully connected to MongoDB Atlas")

        return client[DATABASE_NAME]

    except ConnectionFailure:
        print("Failed to connect to MongoDB")
        return None