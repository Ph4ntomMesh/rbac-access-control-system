from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuditLog, User
from app.rbac.permissions import require_permission


router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"],
)


@router.get(
    "",
    dependencies=[Depends(require_permission("audit.read"))],
)
def list_audit_logs(
    db: Session = Depends(get_db),
):
    logs = db.scalars(
        select(AuditLog)
        .order_by(AuditLog.id.desc())
    ).all()

    return [
        {
            "id": log.id,
            "actor_user_id": log.actor_user_id,
            "action": log.action,
            "target_type": log.target_type,
            "target_id": log.target_id,
            "result": log.result,
            "ip_address": log.ip_address,
            "details": log.details,
        }
        for log in logs
    ]
