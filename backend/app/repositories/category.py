from typing import List, Optional
import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.category import Category
from app.repositories.base import BaseRepository


class CategoryRepository(BaseRepository[Category]):
    def __init__(self):
        super().__init__(Category)

    async def get_by_tenant(
        self, db: AsyncSession, tenant_id: uuid.UUID
    ) -> List[Category]:
        """Fetch categories belonging to a tenant."""
        query = select(self.model).where(self.model.tenant_id == tenant_id)
        result = await db.execute(query)
        return list(result.scalars().all())

    async def get_by_name(
        self, db: AsyncSession, tenant_id: uuid.UUID, name: str
    ) -> Optional[Category]:
        """Fetch category by name (case-insensitive lookup)."""
        query = (
            select(self.model)
            .where(self.model.tenant_id == tenant_id)
            .where(self.model.name.ilike(name))
        )
        result = await db.execute(query)
        return result.scalar_one_or_none()


category_repo = CategoryRepository()
