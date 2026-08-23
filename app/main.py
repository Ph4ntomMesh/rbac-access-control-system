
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
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
    openapi_url="/openapi.json" if settings.debug else None,
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"

    return response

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
