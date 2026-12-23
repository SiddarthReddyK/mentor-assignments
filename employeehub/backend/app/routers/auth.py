from fastapi import APIRouter, Depends, HTTPException

from app.database import get_db
import uuid
from pymysql.err import IntegrityError
from app.dependencies import get_current_user, require_roles
from app.schemas import LoginIn, TokenOut, UserIn, UserOut
from app.security import create_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db=Depends(get_db)):
    with db.cursor() as cursor:
        cursor.execute("SELECT * FROM users WHERE email = %s", (data.email.lower(),))
        user = cursor.fetchone()

    if user is None or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Wrong email or password")

    return {"access_token": create_token(user["id"]), "user": user}


@router.get("/me", response_model=UserOut)
def me(user=Depends(get_current_user)):
    return user

@router.post("/users", response_model=UserOut, status_code=201,
             dependencies=[Depends(require_roles("admin"))])
def create_user(data: UserIn, db=Depends(get_db)):
    user_id = str(uuid.uuid4())
    email = data.email.lower()
    try:
        with db.cursor() as cursor:
            cursor.execute(
                "INSERT INTO users (id, name, email, password_hash, role) "
                "VALUES (%s, %s, %s, %s, %s)",
                (user_id, data.name, email, hash_password(data.password), data.role),
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already exists")
    return {"id": user_id, "name": data.name, "email": email, "role": data.role}