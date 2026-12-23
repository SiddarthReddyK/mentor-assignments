import uuid
from getpass import getpass

from app.database import get_connection
from app.security import hash_password


def main():
    name = input("Name: ").strip()
    email = input("Email: ").strip().lower()
    password = getpass("Password (min 8 characters): ")

    if not name or not email or len(password) < 8:
        print("Enter a name, an email and at least 8 characters for the password")
        return

    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO users (id, name, email, password_hash, role) "
                "VALUES (%s, %s, %s, %s, 'admin')",
                (str(uuid.uuid4()), name, email, hash_password(password)),
            )
        connection.commit()
        print("Admin created")
    finally:
        connection.close()


if __name__ == "__main__":
    main()