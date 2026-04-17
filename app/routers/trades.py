from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import asyncio

from app.database.database import get_db
from app.models.user import User
from app.models.account import TradingAccount
from app.models.trade import Trade
from app.schemas.trade import SyncResponse
from app.routers.auth import get_current_user
from app.core.security import decrypt_token
from app.services.deriv import DerivService

router = APIRouter(prefix="/api/trades", tags=["Trades"])

@router.post("/sync", response_model=SyncResponse)
async def sync_trades(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    account = db.query(TradingAccount).filter(TradingAccount.user_id == current_user.id).first()
    if not account:
        raise HTTPException(status_code=400, detail="No trading account connected")
    
    api_token = decrypt_token(account.api_token)
    deriv_service = DerivService(api_token)
    
    try:
        fetched_trades = await deriv_service.fetch_trades()
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    # Get existing trades to avoid duplicates (using open_time and symbol as unique composite for simplicity)
    existing_trades = db.query(Trade).filter(Trade.user_id == current_user.id).all()
    existing_signatures = {(t.symbol, t.open_time) for t in existing_trades}
    
    new_trades_count = 0
    for t_data in fetched_trades:
        signature = (t_data["symbol"], t_data["open_time"])
        if signature not in existing_signatures:
            new_trade = Trade(
                user_id=current_user.id,
                symbol=t_data["symbol"],
                entry_price=t_data["entry_price"],
                exit_price=t_data["exit_price"],
                profit_loss=t_data["profit_loss"],
                trade_type=t_data["trade_type"],
                open_time=t_data["open_time"],
                close_time=t_data["close_time"],
                duration=t_data["duration"]
            )
            db.add(new_trade)
            new_trades_count += 1
            
    if new_trades_count > 0:
        db.commit()
        
    return {"new_trades_added": new_trades_count}

@router.get("")
def get_trades(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trades = db.query(Trade)\
        .filter(Trade.user_id == current_user.id)\
        .order_by(Trade.open_time.desc())\
        .all()

    return trades