from pydantic import BaseModel
from datetime import datetime

class TradeBase(BaseModel):
    symbol: str
    entry_price: float
    exit_price: float
    profit_loss: float
    trade_type: str
    open_time: datetime
    close_time: datetime
    duration: int

class TradeCreate(TradeBase):
    pass

class TradeResponse(TradeBase):
    id: str
    user_id: str

    class Config:
        from_attributes = True

class SyncResponse(BaseModel):
    new_trades_added: int
