from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuditLog, User
from app.rbac.permissions import require_permission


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


@router.get("/{user_id}")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("users.read")
    ),
):
    """
    Return a specific user after authentication
    and permission checks.
    """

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
