from typing import List, Optional
import uuid
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.shelf import Shelf
from app.models.product import Product
from app.repositories.base import BaseRepository


class ShelfRepository(BaseRepository[Shelf]):
    def __init__(self):
        super().__init__(Shelf)

    async def get_by_tenant(
        self, db: AsyncSession, tenant_id: uuid.UUID
    ) -> List[Shelf]:
        """Fetch shelves belonging to a tenant."""
        query = select(self.model).where(self.model.tenant_id == tenant_id)
        result = await db.execute(query)
        return list(result.scalars().all())

    async def get_by_tenant_with_occupancy(
        self, db: AsyncSession, tenant_id: uuid.UUID
    ) -> List[Shelf]:
        """Fetch shelves and dynamically calculate their occupancy based on product stock."""
        query = (
            select(
                self.model,
                func.coalesce(func.sum(Product.quantity), 0).label("current_occupancy")
            )
            .outerjoin(Product, self.model.id == Product.shelf_id)
            .where(self.model.tenant_id == tenant_id)
            .group_by(self.model.id)
        )
        
        result = await db.execute(query)
        shelves_list = []
        for row in result.all():
            shelf = row[0]
            # Set the dynamic property so the Pydantic response serializer picks it up
            shelf.current_occupancy = int(row[1])
            shelves_list.append(shelf)
        return shelves_list

    async def get_by_position(
        self, db: AsyncSession, tenant_id: uuid.UUID, zone: str, row_label: str, shelf_number: int
    ) -> Optional[Shelf]:
        """Lookup shelf by position coordinates."""
        query = (
            select(self.model)
            .where(self.model.tenant_id == tenant_id)
            .where(self.model.zone == zone)
            .where(self.model.row_label == row_label)
            .where(self.model.shelf_number == shelf_number)
        )
        result = await db.execute(query)
        return result.scalar_one_or_none()


shelf_repo = ShelfRepository()
