export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface Trade {
  id: string;
  user_id: string;
  symbol: string;
  entry_price: number;
  exit_price: number;
  profit_loss: number;
  trade_type: 'buy' | 'sell';
  open_time: string;
  close_time: string;
  duration: number;
}

export interface AnalyticsMetrics {
  total_trades: number;
  win_rate: number;
  total_profit: number;
  average_win: number;
  average_loss: number;
  max_drawdown: number;
}

export interface AccountStatus {
  is_connected: boolean;
}

export interface SyncResponse {
  new_trades_added: number;
}

export interface EquityPoint {
  date: string;
  equity: number;
}

export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  key: keyof Trade;
  direction: SortDirection;
}
