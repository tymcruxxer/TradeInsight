import uuid
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database.database import Base

class TradingAccount(Base):
    __tablename__ = "trading_accounts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    api_token = Column(String, nullable=False) # Encrypted
    created_at = Column(DateTime(timezone=True), server_default=func.now())
