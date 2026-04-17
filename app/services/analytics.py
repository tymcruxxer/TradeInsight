from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.trade import Trade
from app.schemas.analytics import AnalyticsMetrics

def calculate_metrics(db: Session, user_id: str) -> AnalyticsMetrics:
    trades = db.query(Trade).filter(Trade.user_id == user_id).all()
    
    total_trades = len(trades)
    if total_trades == 0:
        return AnalyticsMetrics(
            total_trades=0,
            win_rate=0.0,
            total_profit=0.0,
            average_win=0.0,
            average_loss=0.0,
            max_drawdown=0.0
        )

    winning_trades = [t for t in trades if t.profit_loss > 0]
    losing_trades = [t for t in trades if t.profit_loss <= 0]

    win_rate = (len(winning_trades) / total_trades) * 100
    total_profit = sum(t.profit_loss for t in trades)
    
    average_win = sum(t.profit_loss for t in winning_trades) / len(winning_trades) if winning_trades else 0.0
    average_loss = sum(t.profit_loss for t in losing_trades) / len(losing_trades) if losing_trades else 0.0

    # Calculate max drawdown
    max_drawdown = 0.0
    peak = 0.0
    current_balance = 0.0
    
    # Sort trades by close time to calculate drawdown over time
    sorted_trades = sorted(trades, key=lambda x: x.close_time)
    
    for trade in sorted_trades:
        current_balance += trade.profit_loss
        if current_balance > peak:
            peak = current_balance
        
        drawdown = peak - current_balance
        if drawdown > max_drawdown:
            max_drawdown = drawdown

    return AnalyticsMetrics(
        total_trades=total_trades,
        win_rate=round(win_rate, 2),
        total_profit=round(total_profit, 2),
        average_win=round(average_win, 2),
        average_loss=round(average_loss, 2),
        max_drawdown=round(max_drawdown, 2)
    )
