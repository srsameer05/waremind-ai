from typing import Optional
import uuid
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.token import RefreshToken
from app.repositories.base import BaseRepository


class RefreshTokenRepository(BaseRepository[RefreshToken]):
    def __init__(self):
        super().__init__(RefreshToken)

    async def get_by_token(self, db: AsyncSession, token: str) -> Optional[RefreshToken]:
        """Fetch active token info by hash/string."""
        query = select(self.model).where(self.model.token == token)
        result = await db.execute(query)
        return result.scalar_one_or_none()

    async def revoke_all_user_tokens(self, db: AsyncSession, user_id: uuid.UUID) -> None:
        """Revoke all refresh tokens for a user (e.g. logout everywhere, password reset)."""
        query = (
            update(self.model)
            .where(self.model.user_id == user_id, self.model.is_revoked == False)
            .values(is_revoked=True)
        )
        await db.execute(query)


token_repo = RefreshTokenRepository()
