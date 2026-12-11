import uuid

import pymysql
from fastapi import APIRouter, Depends, HTTPException

from auth import create_token, get_current_user, hash_password, verify_password
from db import get_connection
from schemas import UserCreate, UserLogin

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", status_code=201)
def register(user: UserCreate):
    user_id = str(uuid.uuid4())
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                            "INSERT INTO users (user_id, username, password_hash) "
                            "VALUES (%s, %s, %s)",
                            (user_id, user.username, hash_password(user.password)),
                        )
        conn.commit()
    except pymysql.err.IntegrityError:
        raise HTTPException(status_code=409, detail="Username already exists")
    finally:
        conn.close()
    return {"user_id": user_id, "username": user.username}

@router.post("/login")
def login(creds: UserLogin):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT user_id, username, password_hash FROM users "
                "WHERE username = %s",
                (creds.username,),
            )
            user = cur.fetchone()
    finally:
        conn.close()

    if user is None or not verify_password(creds.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_token(user["user_id"], user["username"])
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return current_user