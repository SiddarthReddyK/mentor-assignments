import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.database import get_db
from app.security import read_token


bearer = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db=Depends(get_db),
):
    error = HTTPException(status_code=401, detail="Not logged in or session expired")
    if credentials is None:
        raise error
    try:
        user_id = read_token(credentials.credentials)
    except jwt.InvalidTokenError:
        raise error

    with db.cursor() as cursor:
        cursor.execute("SELECT id, name, email, role FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
    if user is None:
        raise error
    return user

def require_roles(*roles: str):
    def checker(user=Depends(get_current_user)):
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="You do not have permission")
        return user

    return checker