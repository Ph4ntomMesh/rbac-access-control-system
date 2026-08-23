from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.security import hash_password
from app.database import get_db
from app.models import AuditLog, Role, User
from app.rbac.permissions import require_permission
from app.schemas.auth import AdminUserCreate


router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


@router.get(
    "",
    dependencies=[Depends(require_permission("users.read"))],
)
def list_users(
    db: Session = Depends(get_db),
):
    users = db.scalars(
        select(User)
    ).all()

    return [
        {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_active": user.is_active,
            "roles": [role.name for role in user.roles],
        }
        for user in users
    ]


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    user_data: AdminUserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("users.create")
    ),
):

    if not any(
        role.name == "Admin"
        for role in current_user.roles
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Admin users can create users",
        )
    existing_username = db.scalar(
        select(User).where(User.username == user_data.username)
    )

    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already exists",
        )

    existing_email = db.scalar(
        select(User).where(User.email == user_data.email)
    )

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already exists",
        )

    role = db.scalar(
        select(Role).where(Role.name == user_data.role)
    )

    if role is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found",
        )

    current_role_names = {
        assigned_role.name
        for assigned_role in current_user.roles
    }

    if (
        role.name == "Admin"
        and "Admin" not in current_role_names
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Admin users can assign the Admin role",
        )

    user = User(
        username=user_data.username,
        email=str(user_data.email),
        password_hash=hash_password(user_data.password),
        roles=[role],
    )

    db.add(user)
    db.flush()

    audit_log = AuditLog(
        actor_user_id=current_user.id,
        action="users.create",
        target_type="user",
        target_id=str(user.id),
        result="ALLOW",
        ip_address=None,
        details=f"Created user: {user.username} with role: {role.name}",
    )

    db.add(audit_log)
    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_active": user.is_active,
        "roles": [role.name for role in user.roles],
    }


@router.get("/{user_id}")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("users.read")
    ),
):
    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_active": user.is_active,
        "roles": [role.name for role in user.roles],
    }


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("users.delete")
    ),
):
    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account",
        )

    audit_log = AuditLog(
        actor_user_id=current_user.id,
        action="users.delete",
        target_type="user",
        target_id=str(user.id),
        result="ALLOW",
        ip_address=None,
        details="User deleted successfully",
    )

    db.add(audit_log)
    db.delete(user)
    db.commit()

    return None
