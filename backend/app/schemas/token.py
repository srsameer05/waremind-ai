import uuid
from typing import Optional
from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: Optional[str] = None  # User ID
    type: Optional[str] = None  # access / refresh
    exp: Optional[int] = None  # expiration timestamp


class TokenRefreshRequest(BaseModel):
    refresh_token: str
