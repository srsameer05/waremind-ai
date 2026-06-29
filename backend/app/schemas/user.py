import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserBase(BaseModel):
    email: EmailStr
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)


class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="Password must be at least 8 characters long")
    role: str = Field("viewer", pattern="^(owner|admin|manager|operator|viewer)$")


class UserRegister(BaseModel):
    # Registration of a new Tenant + Owner User
    tenant_name: str = Field(..., min_length=2, max_length=255, description="Organization name")
    email: EmailStr
    password: str = Field(..., min_length=8)
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)


class UserUpdate(BaseModel):
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)
    role: Optional[str] = Field(None, pattern="^(owner|admin|manager|operator|viewer)$")
    status: Optional[str] = Field(None, pattern="^(active|inactive|pending)$")


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(UserBase):
    id: uuid.UUID
    tenant_id: uuid.UUID
    role: str
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class GoogleLoginRequest(BaseModel):
    credential: str = Field(..., description="Google ID Token or Mock Email in demo mode")
    first_name: Optional[str] = None
    last_name: Optional[str] = None
