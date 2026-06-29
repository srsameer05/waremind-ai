from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.user import UserRegister, UserLogin, UserResponse, GoogleLoginRequest
from app.schemas.token import Token, TokenRefreshRequest
from app.services.auth import auth_service
from app.api.deps import get_current_active_user
from app.models.user import User

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_reg: UserRegister, db: AsyncSession = Depends(get_db)
):
    """Register a new tenant company and its owner administrator."""
    return await auth_service.register_tenant_and_owner(db, user_reg)


@router.post("/login", response_model=Token)
async def login(
    login_data: UserLogin, db: AsyncSession = Depends(get_db)
):
    """Authenticate email & password, returning access and refresh tokens."""
    user = await auth_service.authenticate_user(
        db, email=login_data.email, password=login_data.password
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    return await auth_service.create_session(db, user)


@router.post("/refresh", response_model=Token)
async def refresh(
    refresh_data: TokenRefreshRequest, db: AsyncSession = Depends(get_db)
):
    """Exchange a refresh token for rotated new access & refresh tokens."""
    return await auth_service.refresh_session(db, refresh_data.refresh_token)


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(
    logout_data: TokenRefreshRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Revoke the current refresh token and terminate the active session."""
    await auth_service.revoke_session(db, logout_data.refresh_token)
    return {"message": "Logged out successfully"}


@router.post("/google", response_model=Token)
async def google_login(
    google_data: GoogleLoginRequest, db: AsyncSession = Depends(get_db)
):
    """Authenticate via Google SSO (supports mock email in demo mode)."""
    user = await auth_service.authenticate_google_user(
        db,
        credential=google_data.credential,
        first_name=google_data.first_name,
        last_name=google_data.last_name,
    )
    return await auth_service.create_session(db, user)

