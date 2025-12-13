from fastapi import FastAPI
from .db import engine, Base
from .routers import auth, users, clubs, assessments, csv_import, admin
from .config import settings
import uvicorn

# create tables if not exist (development bootstrap)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Soccer Assess API")

app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(clubs.router, prefix="/api")
app.include_router(assessments.router, prefix="/api")
app.include_router(csv_import.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

@app.get("/api/health")
def health():
    return {"status":"ok"}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)