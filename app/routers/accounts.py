from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.models.account import TradingAccount
from app.schemas.account import AccountCreate, AccountResponse, AccountStatus
from app.routers.auth import get_current_user
from app.core.security import encrypt_token

router = APIRouter(prefix="/api/accounts", tags=["Accounts"])

@router.post("/connect", response_model=AccountResponse)
def connect_account(account: AccountCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Check if user already has an account connected
    existing_account = db.query(TradingAccount).filter(TradingAccount.user_id == current_user.id).first()
    
    encrypted_token = encrypt_token(account.api_token)
    
    if existing_account:
        existing_account.api_token = encrypted_token
        db.commit()
        db.refresh(existing_account)
        return existing_account
    else:
        new_account = TradingAccount(user_id=current_user.id, api_token=encrypted_token)
        db.add(new_account)
        db.commit()
        db.refresh(new_account)
        return new_account

@router.get("/status", response_model=AccountStatus)
def get_account_status(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    account = db.query(TradingAccount).filter(TradingAccount.user_id == current_user.id).first()
    return {"is_connected": account is not None}
