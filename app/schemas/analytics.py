from pydantic import BaseModel

class AnalyticsMetrics(BaseModel):
    total_trades: int
    win_rate: float
    total_profit: float
    average_win: float
    average_loss: float
    max_drawdown: float
