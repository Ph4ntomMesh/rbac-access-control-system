from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Permission
from app.rbac.permissions import require_permission


router = APIRouter(
    prefix="/permissions",
    tags=["Permissions"],
)


@router.get(
    "",
    dependencies=[Depends(require_permission("users.read"))],
)
def list_permissions(
    db: Session = Depends(get_db),
):
    permissions = db.scalars(
        select(Permission)
    ).all()

    return [
        {
            "id": permission.id,
            "name": permission.name,
            "description": permission.description,
            "roles": [
                role.name
                for role in permission.roles
            ],
        }
        for permission in permissions
    ]
