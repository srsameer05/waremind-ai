import uuid
from datetime import datetime, timezone
from typing import List
from sqlalchemy import String, Integer, DateTime, Uuid, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Shelf(Base):
    __tablename__ = "shelves"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    tenant_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("tenants.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    zone: Mapped[str] = mapped_column(String(50), nullable=False)  # e.g., Zone A
    row_label: Mapped[str] = mapped_column(String(50), nullable=False)  # e.g., Row 3
    shelf_number: Mapped[int] = mapped_column(Integer, nullable=False)  # e.g., 2
    max_capacity: Mapped[int] = mapped_column(Integer, default=100, server_default="100")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    products: Mapped[List["Product"]] = relationship("Product", back_populates="shelf")
