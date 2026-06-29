from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.tenant import Tenant
from app.repositories.base import BaseRepository


class TenantRepository(BaseRepository[Tenant]):
    def __init__(self):
        super().__init__(Tenant)

    async def get_by_slug(self, db: AsyncSession, slug: str) -> Optional[Tenant]:
        """Fetch a tenant by slug."""
        query = select(self.model).where(self.model.slug == slug)
        result = await db.execute(query)
        return result.scalar_one_or_none()


tenant_repo = TenantRepository()
