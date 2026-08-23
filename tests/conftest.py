import os

os.environ["DATABASE_URL"] = "sqlite:///./test_rbac.db"
os.environ["SECRET_KEY"] = "test-only-secret-key-for-pytest-12345678901234567890"
os.environ["DEBUG"] = "False"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Permission, Role, User
from app.auth.security import hash_password

TEST_EMPLOYEE_PASSWORD = "Employee123!"
TEST_ADMIN_PASSWORD = "Admin123!"
TEST_TARGET_PASSWORD = "Target123!"





TEST_DATABASE_URL = "sqlite:///./test_rbac.db"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
)

TestingSessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


@pytest.fixture()
def db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    session = TestingSessionLocal()

    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


@pytest.fixture()
def setup_rbac(db):
    read_permission = Permission(
        name="users.read",
        description="Read users",
    )

    delete_permission = Permission(
        name="users.delete",
        description="Delete users",
    )

    employee_role = Role(
        name="Employee",
        description="Standard employee",
        permissions=[read_permission],
    )

    admin_role = Role(
        name="Admin",
        description="Administrator",
        permissions=[
            read_permission,
            delete_permission,
        ],
    )

    employee = User(
        username="employee",
        email="employee@example.com",
        password_hash=hash_password(TEST_EMPLOYEE_PASSWORD),
        roles=[employee_role],
        is_active=True,
    )

    admin = User(
        username="admin",
        email="admin@example.com",
        password_hash=hash_password(TEST_ADMIN_PASSWORD),
        roles=[admin_role],
        is_active=True,
    )

    target = User(
        username="target",
        email="target@example.com",
        password_hash=hash_password(TEST_TARGET_PASSWORD),
        is_active=True,
    )

    db.add_all([employee, admin, target])
    db.commit()

    return {
        "employee": employee,
        "admin": admin,
        "target": target,
    }


def login(client, email, password):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )

    assert response.status_code == 200

    return response.json()["access_token"]
