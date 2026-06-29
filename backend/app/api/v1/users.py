from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core import security
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.repositories.user import user_repo
from app.api.deps import get_current_active_user, RoleChecker
from app.models.user import User

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_active_user)):
    """Retrieve details of the logged-in user profile."""
    return current_user


@router.get(
    "/",
    response_model=List[UserResponse],
    dependencies=[Depends(RoleChecker(["owner", "admin"]))],
)
async def list_users(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all users belonging to the current tenant organization (RBAC: Owner/Admin)."""
    return await user_repo.get_by_tenant(
        db, tenant_id=current_user.tenant_id, skip=skip, limit=limit
    )


@router.post(
    "/",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(RoleChecker(["owner", "admin"]))],
)
async def create_user(
    user_in: UserCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new user within the current tenant organization (RBAC: Owner/Admin)."""
    # Check if email is already taken
    existing_user = await user_repo.get_by_email(db, user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Hash user password
    hashed_password = security.get_password_hash(user_in.password)
    
    # Store user mapped to current owner/admin tenant ID
    user_data = {
        "tenant_id": current_user.tenant_id,
        "email": user_in.email,
        "hashed_password": hashed_password,
        "first_name": user_in.first_name,
        "last_name": user_in.last_name,
        "role": user_in.role,
        "status": "active",
    }
    
    return await user_repo.create(db, obj_in=user_data)
