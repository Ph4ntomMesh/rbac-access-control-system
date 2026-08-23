
from app.routes.permissions import router as permissions_router
from app.routes.roles import router as roles_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.audit import router as audit_router
from app.auth.routes import router as auth_router
from app.config import settings
from app.routes.users import router as users_router



app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(permissions_router)
app.include_router(roles_router)
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(audit_router)

@app.get("/")
def root():
    return {
        "message": "RBAC Access Control System is running",
        "version": app.version,
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }
