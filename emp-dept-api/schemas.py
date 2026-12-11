from pydantic import BaseModel, Field

class UserLogin(BaseModel):
    username: str
    password: str

class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=6, max_length=100)

class DeptCreate(BaseModel):
    dept_name: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=100)

class EmpCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    salary: float = Field(gt=0)
    dept_id: str = Field(min_length=36, max_length=36)

class DeptUpdate(BaseModel):
    dept_name: str | None = Field(default=None, min_length=2, max_length=100)
    location: str | None = Field(default=None, min_length=2, max_length=100)

class EmpUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    email: str | None = Field(default=None, min_length=5, max_length=150)
    salary: float | None = Field(default=None, gt=0)
    dept_id: str | None = Field(default=None, min_length=36, max_length=36)