import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Activity, Award, RefreshCw, ArrowRight } from 'lucide-react';
import { StatCard, Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EquityChart } from '../components/charts/EquityChart';
import { TableSkeleton } from '../components/ui/Skeleton';
import { tradesApi, analyticsApi, accountApi } from '../lib/api';
import { Trade, AnalyticsMetrics, EquityPoint } from '../types';

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

function buildEquityCurve(trades: Trade[]): EquityPoint[] {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.close_time).getTime() - new Date(b.close_time).getTime()
  );
  let running = 0;
  return sorted.map((t) => {
    running += t.profit_loss;
    return {
      date: new Date(t.close_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      equity: Math.round(running * 100) / 100,
    };
  });
}

export function DashboardPage() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [equityData, setEquityData] = useState<EquityPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const [tradesRes, metricsRes, statusRes] = await Promise.all([
        tradesApi.list().catch(() => ({ data: [] })),
        analyticsApi.metrics().catch(() => ({ data: null })),
        accountApi.status().catch(() => ({ data: { is_connected: false } })),
      ]);
      const tradeList: Trade[] = tradesRes.data;
      setTrades(tradeList);
      setMetrics(metricsRes.data);
      setIsConnected(statusRes.data.is_connected);
      setEquityData(buildEquityCurve(tradeList));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('');
    try {
      const res = await tradesApi.sync();
      const added = res.data.new_trades_added;
      setSyncMessage(added > 0 ? `${added} new trade${added !== 1 ? 's' : ''} synced` : 'Already up to date');
      await fetchData();
    } catch {
      setSyncMessage('Sync failed. Please try again.');
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMessage(''), 4000);
    }
  };

  const recentTrades = trades.slice(-5).reverse();

  return (
    <div className="space-y-6 max-w-7xl">
      {!isConnected && !loading && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
              <Activity className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">No account connected</p>
              <p className="text-xs text-amber-600 dark:text-amber-400">Connect your Deriv account to sync trades</p>
            </div>
          </div>
          <Button size="sm" onClick={() => navigate('/connect-account')}>
            Connect Now <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total P&L"
          value={metrics ? `${metrics.total_profit >= 0 ? '+' : ''}$${metrics.total_profit.toFixed(2)}` : '$0.00'}
          change={metrics && metrics.total_profit !== 0 ? (metrics.total_profit >= 0 ? 'Profitable' : 'In drawdown') : undefined}
          changePositive={metrics ? metrics.total_profit >= 0 : undefined}
          icon={<TrendingUp className="w-5 h-5" />}
          loading={loading}
        />
        <StatCard
          label="Win Rate"
          value={metrics ? `${metrics.win_rate.toFixed(1)}%` : '0%'}
          change={metrics ? (metrics.win_rate >= 50 ? 'Above average' : 'Below average') : undefined}
          changePositive={metrics ? metrics.win_rate >= 50 : undefined}
          icon={<Award className="w-5 h-5" />}
          loading={loading}
        />
        <StatCard
          label="Total Trades"
          value={metrics ? metrics.total_trades.toLocaleString() : '0'}
          icon={<Activity className="w-5 h-5" />}
          loading={loading}
        />
        <StatCard
          label="Max Drawdown"
          value={metrics ? `$${metrics.max_drawdown.toFixed(2)}` : '$0.00'}
          changePositive={false}
          icon={<TrendingDown className="w-5 h-5" />}
          loading={loading}
        />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Equity Curve</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Cumulative profit over time</p>
          </div>
          <div className="flex items-center gap-3">
            {syncMessage && (
              <span className={`text-xs font-medium ${syncMessage.includes('failed') ? 'text-red-500' : 'text-emerald-600'}`}>
                {syncMessage}
              </span>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSync}
              loading={syncing}
              disabled={!isConnected}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync Trades
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="h-[280px] bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
        ) : equityData.length === 0 ? (
          <div className="h-[280px] flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
              <TrendingUp className="w-7 h-7 text-zinc-400" />
            </div>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">No trades yet</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Sync your account to see your equity curve</p>
          </div>
        ) : (
          <EquityChart data={equityData} />
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Recent Trades</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Last 5 recorded trades</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/trades')}>
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : recentTrades.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">No trades recorded yet</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Click "Sync Trades" to import your history</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  {['Symbol', 'Type', 'Entry', 'Exit', 'P&L', 'Duration'].map((h) => (
                    <th key={h} className="text-left py-2.5 pr-6 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentTrades.map((trade) => (
                  <tr key={trade.id} className="border-b border-zinc-50 dark:border-zinc-800/50 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3 pr-6 font-semibold text-zinc-900 dark:text-white">{trade.symbol}</td>
                    <td className="py-3 pr-6">
                      <Badge variant={trade.trade_type === 'buy' ? 'success' : 'error'}>
                        {trade.trade_type.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3 pr-6 text-zinc-600 dark:text-zinc-400 font-mono">${trade.entry_price.toFixed(4)}</td>
                    <td className="py-3 pr-6 text-zinc-600 dark:text-zinc-400 font-mono">${trade.exit_price.toFixed(4)}</td>
                    <td className={`py-3 pr-6 font-semibold font-mono ${trade.profit_loss >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {trade.profit_loss >= 0 ? '+' : ''}${trade.profit_loss.toFixed(2)}
                    </td>
                    <td className="py-3 pr-6 text-zinc-500 dark:text-zinc-400">{formatDuration(trade.duration)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
