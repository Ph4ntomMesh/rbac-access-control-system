from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models import AuditLog, User


def require_permission(permission_name: str):
    def permission_checker(
        request: Request,
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> User:
        has_permission = any(
            permission.name == permission_name
            for role in current_user.roles
            for permission in role.permissions
        )

        if not has_permission:
            audit_log = AuditLog(
                actor_user_id=current_user.id,
                action=permission_name,
                target_type="permission",
                target_id=None,
                result="DENY",
                ip_address=request.client.host if request.client else None,
                details="Permission denied",
            )

            db.add(audit_log)
            db.commit()

            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )

        return current_user

    return permission_checker
