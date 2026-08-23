from app.models import AuditLog, User

from tests.conftest import login


def test_employee_can_read_users(client, setup_rbac):
    token = login(
        client,
        "employee@example.com",
        "Employee123!",
    )

    response = client.get(
        "/users",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200


def test_employee_cannot_delete_user(client, setup_rbac, db):
    token = login(
        client,
        "employee@example.com",
        "Employee123!",
    )

    target_id = setup_rbac["target"].id

    response = client.delete(
        f"/users/{target_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403

    audit = (
        db.query(AuditLog)
        .filter(AuditLog.actor_user_id == setup_rbac["employee"].id)
        .order_by(AuditLog.id.desc())
        .first()
    )

    assert audit is not None
    assert audit.result == "DENY"
    assert audit.action == "users.delete"


def test_admin_can_delete_user(client, setup_rbac, db):
    token = login(
        client,
        "admin@example.com",
        "Admin123!",
    )

    target_id = setup_rbac["target"].id

    response = client.delete(
        f"/users/{target_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 204

    deleted_user = db.get(User, target_id)

    assert deleted_user is None

    audit = (
        db.query(AuditLog)
        .filter(AuditLog.actor_user_id == setup_rbac["admin"].id)
        .order_by(AuditLog.id.desc())
        .first()
    )

    assert audit is not None
    assert audit.result == "ALLOW"
    assert audit.action == "users.delete"
    assert audit.target_type == "user"
    assert audit.target_id == str(target_id)


def test_wrong_password_is_rejected(client, setup_rbac):
    response = client.post(
        "/auth/login",
        json={
            "email": "employee@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401


def test_missing_token_is_rejected(client, setup_rbac):
    response = client.get("/users")

    assert response.status_code == 401
def test_inactive_user_cannot_login(client, setup_rbac, db):
    user = setup_rbac["employee"]
    user.is_active = False
    db.commit()

    response = client.post(
        "/auth/login",
        json={
            "email": "employee@example.com",
            "password": "Employee123!",
        },
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "User account is disabled"
