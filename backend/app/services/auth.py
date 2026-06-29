from datetime import datetime, timedelta, timezone
import re
import uuid
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import security
from app.core.config import settings
from app.models.tenant import Tenant
from app.models.user import User
from app.models.token import RefreshToken
from app.schemas.user import UserRegister, UserCreate
from app.schemas.token import Token
from app.repositories.tenant import tenant_repo
from app.repositories.user import user_repo
from app.repositories.token import token_repo


def slugify(text: str) -> str:
    """Convert text to a clean URL-friendly slug."""
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s-]+", "-", text)
    return text


class AuthService:
    async def register_tenant_and_owner(
        self, db: AsyncSession, user_reg: UserRegister
    ) -> User:
        """Register a new Tenant and create the Owner user account in a transaction."""
        # Check if email already exists
        existing_user = await user_repo.get_by_email(db, user_reg.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered",
            )

        # Generate unique slug for tenant
        base_slug = slugify(user_reg.tenant_name)
        slug = base_slug
        counter = 1
        while await tenant_repo.get_by_slug(db, slug):
            slug = f"{base_slug}-{counter}"
            counter += 1

        # Create Tenant
        tenant_db = await tenant_repo.create(
            db, obj_in={"name": user_reg.tenant_name, "slug": slug}
        )

        # Create Owner User
        hashed_password = security.get_password_hash(user_reg.password)
        user_db = await user_repo.create(
            db,
            obj_in={
                "tenant_id": tenant_db.id,
                "email": user_reg.email,
                "hashed_password": hashed_password,
                "first_name": user_reg.first_name,
                "last_name": user_reg.last_name,
                "role": "owner",
                "status": "active",
            },
        )
        return user_db

    async def authenticate_user(
        self, db: AsyncSession, email: str, password: str
    ) -> Optional[User]:
        """Authenticate user email/password."""
        user = await user_repo.get_by_email(db, email)
        if not user or user.status != "active":
            return None
        if not security.verify_password(password, user.hashed_password):
            return None
        return user

    async def create_session(self, db: AsyncSession, user: User) -> Token:
        """Create fresh access & refresh tokens and save refresh token to DB."""
        access_token = security.create_access_token(subject=user.id)
        refresh_token = security.create_refresh_token(subject=user.id)
        
        expires_at = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
        
        # Save refresh token in database
        await token_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "token": refresh_token,
                "expires_at": expires_at,
            },
        )
        
        return Token(access_token=access_token, refresh_token=refresh_token)

    async def refresh_session(self, db: AsyncSession, refresh_token_str: str) -> Token:
        """Verify refresh token and issue new access & refresh tokens (rotation)."""
        # 1. Decode token
        user_id_str = security.verify_token(refresh_token_str, settings.JWT_REFRESH_SECRET)
        if not user_id_str:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token",
            )
            
        # 2. Check token in DB
        db_token = await token_repo.get_by_token(db, refresh_token_str)
        if not db_token or db_token.is_revoked or db_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
            # If token is reused/revoked, revoke ALL user tokens as a precaution (replay attack protection)
            if db_token:
                await token_repo.revoke_all_user_tokens(db, db_token.user_id)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Compromised or expired session",
            )
            
        # 3. Get user
        user = await user_repo.get(db, uuid.UUID(user_id_str))
        if not user or user.status != "active":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User inactive or not found",
            )
            
        # 4. Rotate: revoke old, create new
        db_token.is_revoked = True
        db.add(db_token)
        
        return await self.create_session(db, user)

    async def revoke_session(self, db: AsyncSession, refresh_token_str: str) -> None:
        """Revoke a refresh token on logout."""
        db_token = await token_repo.get_by_token(db, refresh_token_str)
        if db_token:
            db_token.is_revoked = True
            db.add(db_token)

    async def authenticate_google_user(
        self,
        db: AsyncSession,
        credential: str,
        first_name: Optional[str] = None,
        last_name: Optional[str] = None,
    ) -> User:
        """Authenticate user using Google ID Token. In demo mode, credential is the email itself."""
        email = credential.strip()
        
        # Validation for demo mode email
        if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Google credentials format",
            )

        # 1. Check if user already exists
        user = await user_repo.get_by_email(db, email)
        if user:
            if user.status != "active":
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="User inactive or suspended",
                )
            return user

        # 2. User doesn't exist - Auto-provision new Tenant & User Owner
        username = email.split("@")[0]
        tenant_name = f"{username.capitalize()}'s Hub"
        
        # Generate unique slug
        base_slug = slugify(tenant_name)
        slug = base_slug
        counter = 1
        while await tenant_repo.get_by_slug(db, slug):
            slug = f"{base_slug}-{counter}"
            counter += 1

        # Create Tenant
        tenant_db = await tenant_repo.create(
            db, obj_in={"name": tenant_name, "slug": slug}
        )

        # Create User Owner (generate a random hash for password since they use SSO)
        random_pwd = str(uuid.uuid4())
        hashed_password = security.get_password_hash(random_pwd)
        
        user_db = await user_repo.create(
            db,
            obj_in={
                "tenant_id": tenant_db.id,
                "email": email,
                "hashed_password": hashed_password,
                "first_name": first_name or username.capitalize(),
                "last_name": last_name or "",
                "role": "owner",
                "status": "active",
            },
        )
        return user_db


auth_service = AuthService()
