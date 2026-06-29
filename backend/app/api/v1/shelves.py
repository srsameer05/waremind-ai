from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.shelf import ShelfCreate, ShelfResponse
from app.repositories.shelf import shelf_repo
from app.api.deps import get_current_active_user, RoleChecker
from app.models.user import User

router = APIRouter()


@router.get("/", response_model=List[ShelfResponse])
async def list_shelves(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List physical layout shelves for the active tenant, including dynamically computed occupancy."""
    return await shelf_repo.get_by_tenant_with_occupancy(db, tenant_id=current_user.tenant_id)


@router.post(
    "/",
    response_model=ShelfResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(RoleChecker(["owner", "admin"]))],
)
async def create_shelf(
    shelf_in: ShelfCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new physical shelf layout (RBAC: Admin+)."""
    # Check if shelf at position already exists
    existing = await shelf_repo.get_by_position(
        db,
        tenant_id=current_user.tenant_id,
        zone=shelf_in.zone,
        row_label=shelf_in.row_label,
        shelf_number=shelf_in.shelf_number,
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Shelf at {shelf_in.zone} - {shelf_in.row_label} - Position {shelf_in.shelf_number} already exists",
        )

    shelf_data = {
        "tenant_id": current_user.tenant_id,
        "zone": shelf_in.zone,
        "row_label": shelf_in.row_label,
        "shelf_number": shelf_in.shelf_number,
        "max_capacity": shelf_in.max_capacity,
    }
    
    db_shelf = await shelf_repo.create(db, obj_in=shelf_data)
    # Set default computed occupancy to 0 for creation response
    db_shelf.current_occupancy = 0
    return db_shelf
