from pydantic import BaseModel
from datetime import datetime

class AccountCreate(BaseModel):
    api_token: str

class AccountResponse(BaseModel):
    id: str
    user_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class AccountStatus(BaseModel):
    is_connected: bool
