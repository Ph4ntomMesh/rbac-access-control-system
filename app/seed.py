from sqlalchemy import select

from app.database import SessionLocal
from app.models import Permission, Role


PERMISSIONS = {
    "users.read": "View users",
    "users.create": "Create users",
    "users.update": "Update users",
    "users.delete": "Delete users",
    "roles.read": "View roles",
    "roles.create": "Create roles",
    "roles.update": "Update roles",
    "roles.delete": "Delete roles",
    "permissions.read": "View permissions",
    "audit.read": "View audit logs",
}


ROLE_PERMISSIONS = {
    "Admin": list(PERMISSIONS.keys()),
    "Manager": [
        "users.read",
        "users.create",
        "users.update",
        "roles.read",
        "permissions.read",
    ],
    "Employee": [
        "users.read",
    ],
    "Auditor": [
        "users.read",
        "audit.read",
    ],
}


def seed_database() -> None:
    db = SessionLocal()

    try:
        permissions = {}

        for name, description in PERMISSIONS.items():
            permission = db.scalar(
                select(Permission).where(Permission.name == name)
            )

            if permission is None:
                permission = Permission(
                    name=name,
                    description=description,
                )
                db.add(permission)

            permissions[name] = permission

        db.flush()

        for role_name, permission_names in ROLE_PERMISSIONS.items():
            role = db.scalar(
                select(Role).where(Role.name == role_name)
            )

            if role is None:
                role = Role(
                    name=role_name,
                    description=f"{role_name} role",
                )
                db.add(role)
                db.flush()

            role.permissions = [
                permissions[name]
                for name in permission_names
            ]

        db.commit()

        print("Database seeded successfully.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
