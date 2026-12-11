import requests

BASE_URL = "http://127.0.0.1:8000"
USERNAME = "siddarth"
PASSWORD = "pass1234"

DEPTS = [
    ("Engineering", "Hyderabad"),
    ("Human Resources", "Mumbai"),
    ("Finance", "Bengaluru"),
    ("Marketing", "Chennai"),
    ("Sales", "Pune"),
]

FIRST_NAMES = ["Aarav", "Vivaan", "Ananya", "Diya", "Rohan", "Priya", "Karthik"]
LAST_NAMES = ["Sharma", "Reddy", "Rao", "Patel", "Nair"]


def login():
    r = requests.post(
        f"{BASE_URL}/auth/login",
        json={"username": USERNAME, "password": PASSWORD},
    )
    r.raise_for_status()
    return r.json()["access_token"]


def post_record(table, data, headers):
    r = requests.post(f"{BASE_URL}/{table}", json=data, headers=headers)
    r.raise_for_status()
    return r.json()


def main():
    token = login()
    headers = {"Authorization": f"Bearer {token}"}

    dept_ids = []
    for name, location in DEPTS:
        created = post_record(
            "dept", {"dept_name": name, "location": location}, headers
        )
        dept_ids.append(created["dept_id"])
        print("dept created:", name)

    for i in range(35):
        first = FIRST_NAMES[i % 7]
        last = LAST_NAMES[i // 7]
        data = {
            "name": f"{first} {last}",
            "email": f"{first.lower()}.{last.lower()}@company.com",
            "salary": 30000 + i * 1500,
            "dept_id": dept_ids[i % 5],
        }
        post_record("emp", data, headers)
        print("emp created:", data["name"])

    print("Done: 5 departments and 35 employees")


if __name__ == "__main__":
    main()