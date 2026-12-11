from fastapi import FastAPI
from routes.queries import router as queries_router

from routes.auth_routes import router as auth_router
from routes.records import router as records_router

app = FastAPI(title="Emp-Dept API")
app.include_router(auth_router)
app.include_router(records_router)
app.include_router(queries_router)

@app.get("/health")
def health():
    return {"status":"ok"}
