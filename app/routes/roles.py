from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Role
from app.rbac.permissions import require_permission


router = APIRouter(
    prefix="/roles",
    tags=["Roles"],
)


@router.get(
    "",
    dependencies=[Depends(require_permission("users.read"))],
)
def list_roles(
    db: Session = Depends(get_db),
):
    roles = db.scalars(
        select(Role)
    ).all()

    return [
        {
            "id": role.id,
            "name": role.name,
            "description": role.description,
            "users": len(role.users),
            "permissions": [
                permission.name
                for permission in role.permissions
            ],
        }
        for role in roles
    ]
