from typing import List, Optional
import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product
from app.repositories.base import BaseRepository


class ProductRepository(BaseRepository[Product]):
    def __init__(self):
        super().__init__(Product)

    async def get_by_tenant(
        self, db: AsyncSession, tenant_id: uuid.UUID, skip: int = 0, limit: int = 100
    ) -> List[Product]:
        """Fetch all products belonging to a tenant."""
        query = (
            select(self.model)
            .where(self.model.tenant_id == tenant_id)
            .offset(skip)
            .limit(limit)
        )
        result = await db.execute(query)
        return list(result.scalars().all())

    async def get_by_sku(
        self, db: AsyncSession, tenant_id: uuid.UUID, sku: str
    ) -> Optional[Product]:
        """Fetch a single product by its SKU within a tenant context."""
        query = (
            select(self.model)
            .where(self.model.tenant_id == tenant_id)
            .where(self.model.sku == sku)
        )
        result = await db.execute(query)
        return result.scalar_one_or_none()

    async def get_low_stock(
        self, db: AsyncSession, tenant_id: uuid.UUID
    ) -> List[Product]:
        """Fetch products where the quantity is below the minimum stock level threshold."""
        query = (
            select(self.model)
            .where(self.model.tenant_id == tenant_id)
            .where(self.model.quantity < self.model.min_stock_level)
        )
        result = await db.execute(query)
        return list(result.scalars().all())


product_repo = ProductRepository()
