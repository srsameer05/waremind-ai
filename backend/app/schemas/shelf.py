import uuid
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class ShelfBase(BaseModel):
    zone: str = Field(..., min_length=1, max_length=50)
    row_label: str = Field(..., min_length=1, max_length=50)
    shelf_number: int = Field(..., ge=1)
    max_capacity: int = Field(100, ge=1)


class ShelfCreate(ShelfBase):
    pass


class ShelfResponse(ShelfBase):
    id: uuid.UUID
    tenant_id: uuid.UUID
    created_at: datetime
    current_occupancy: int = 0  # Computed dynamically on the API side

    model_config = ConfigDict(from_attributes=True)
