from sqlalchemy import select

from app.database import SessionLocal
from app.models import Role, User


def assign_admin() -> None:
    db = SessionLocal()

    try:
        user = db.scalar(
            select(User).where(
                User.email == "admin.test@example.com"
            )
        )

        role = db.scalar(
            select(Role).where(Role.name == "Admin")
        )

        if user is None:
            print("Admin test user not found.")
            return

        if role is None:
            print("Admin role not found.")
            return

        if role not in user.roles:
            user.roles.append(role)
            db.commit()
            print(f"Assigned {role.name} role to {user.username}.")
        else:
            print(f"{user.username} already has {role.name} role.")

    finally:
        db.close()


if __name__ == "__main__":
    assign_admin()
