import React, { useEffect, useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Activity, Award, ChartBar as BarChart2, Target } from 'lucide-react';
import { Card, StatCard } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { ProfitLossChart, PLDataPoint } from '../components/charts/ProfitLossChart';
import { WinLossDonut } from '../components/charts/WinLossDonut';
import { EquityChart } from '../components/charts/EquityChart';
import { analyticsApi, tradesApi } from '../lib/api';
import { AnalyticsMetrics, Trade, EquityPoint } from '../types';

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

function buildMonthlyPL(trades: Trade[]): PLDataPoint[] {
  const map = new Map<string, number>();
  for (const t of trades) {
    const d = new Date(t.close_time);
    const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    map.set(key, (map.get(key) ?? 0) + t.profit_loss);
  }
  return Array.from(map.entries()).map(([label, value]) => ({
    label,
    value: Math.round(value * 100) / 100,
  }));
}

function buildSymbolPL(trades: Trade[]): PLDataPoint[] {
  const map = new Map<string, number>();
  for (const t of trades) {
    map.set(t.symbol, (map.get(t.symbol) ?? 0) + t.profit_loss);
  }
  return Array.from(map.entries())
    .map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
}

export function AnalyticsPage() {
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.metrics().catch(() => ({ data: null })),
      tradesApi.list().catch(() => ({ data: [] })),
    ]).then(([metricsRes, tradesRes]) => {
      setMetrics(metricsRes.data);
      setTrades(tradesRes.data ?? []);
    }).finally(() => setLoading(false));
  }, []);

  const equityData = useMemo(() => buildEquityCurve(trades), [trades]);
  const monthlyData = useMemo(() => buildMonthlyPL(trades), [trades]);
  const symbolData = useMemo(() => buildSymbolPL(trades), [trades]);

  const wins = useMemo(() => trades.filter((t) => t.profit_loss > 0).length, [trades]);
  const losses = useMemo(() => trades.filter((t) => t.profit_loss <= 0).length, [trades]);

  const profitFactor = useMemo(() => {
    const grossWin = trades.filter((t) => t.profit_loss > 0).reduce((s, t) => s + t.profit_loss, 0);
    const grossLoss = Math.abs(trades.filter((t) => t.profit_loss < 0).reduce((s, t) => s + t.profit_loss, 0));
    return grossLoss === 0 ? grossWin > 0 ? Infinity : 0 : grossWin / grossLoss;
  }, [trades]);

  const isEmpty = !loading && trades.length === 0;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total P&L"
          value={metrics ? `${metrics.total_profit >= 0 ? '+' : ''}$${metrics.total_profit.toFixed(2)}` : '$0.00'}
          changePositive={metrics ? metrics.total_profit >= 0 : undefined}
          change={metrics && metrics.total_profit !== 0 ? (metrics.total_profit >= 0 ? 'Profitable' : 'In drawdown') : undefined}
          icon={<TrendingUp className="w-5 h-5" />}
          loading={loading}
        />
        <StatCard
          label="Win Rate"
          value={metrics ? `${metrics.win_rate.toFixed(1)}%` : '0%'}
          changePositive={metrics ? metrics.win_rate >= 50 : undefined}
          change={metrics ? (metrics.win_rate >= 50 ? 'Above average' : 'Below average') : undefined}
          icon={<Award className="w-5 h-5" />}
          loading={loading}
        />
        <StatCard
          label="Profit Factor"
          value={loading ? '—' : isFinite(profitFactor) ? profitFactor.toFixed(2) : '∞'}
          changePositive={profitFactor >= 1}
          change={profitFactor >= 1.5 ? 'Strong edge' : profitFactor >= 1 ? 'Slight edge' : 'Negative edge'}
          icon={<Target className="w-5 h-5" />}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="mb-5">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Monthly P&L</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Profit and loss grouped by month</p>
          </div>
          {loading ? (
            <div className="h-[260px] bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
          ) : isEmpty ? (
            <EmptyChart label="No monthly data yet" />
          ) : (
            <ProfitLossChart data={monthlyData} />
          )}
        </Card>

        <Card>
          <div className="mb-5">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Win / Loss</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Trade outcome distribution</p>
          </div>
          {loading ? (
            <div className="h-[200px] bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
          ) : isEmpty ? (
            <EmptyChart label="No trade data yet" height="h-[200px]" />
          ) : (
            <>
              <WinLossDonut wins={wins} losses={losses} />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="bg-emerald-50 dark:bg-emerald-950/40 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{wins}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Wins</p>
                </div>
                <div className="bg-red-50 dark:bg-red-950/40 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-red-500">{losses}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Losses</p>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>

      <Card>
        <div className="mb-5">
          <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Equity Curve</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Cumulative profit over all trades</p>
        </div>
        {loading ? (
          <div className="h-[280px] bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
        ) : isEmpty ? (
          <EmptyChart label="No equity data yet" height="h-[280px]" />
        ) : (
          <EquityChart data={equityData} />
        )}
      </Card>

      <Card>
        <div className="mb-5">
          <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">P&L by Symbol</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Top 10 instruments by cumulative profit</p>
        </div>
        {loading ? (
          <div className="h-[260px] bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
        ) : isEmpty ? (
          <EmptyChart label="No symbol data yet" />
        ) : (
          <ProfitLossChart data={symbolData} />
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <MetricRow
          label="Avg Win"
          value={metrics ? `+$${metrics.average_win.toFixed(2)}` : '$0.00'}
          positive
          loading={loading}
        />
        <MetricRow
          label="Avg Loss"
          value={metrics ? `$${metrics.average_loss.toFixed(2)}` : '$0.00'}
          positive={false}
          loading={loading}
        />
        <MetricRow
          label="Total Trades"
          value={metrics ? metrics.total_trades.toLocaleString() : '0'}
          loading={loading}
        />
      </div>
    </div>
  );
}

function EmptyChart({ label, height = 'h-[260px]' }: { label: string; height?: string }) {
  return (
    <div className={`${height} flex flex-col items-center justify-center text-center`}>
      <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-3">
        <BarChart2 className="w-6 h-6 text-zinc-400" />
      </div>
      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{label}</p>
      <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Sync your trades to see analytics</p>
    </div>
  );
}

function MetricRow({
  label,
  value,
  positive,
  loading,
}: {
  label: string;
  value: string;
  positive?: boolean;
  loading: boolean;
}) {
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">{label}</p>
      {loading ? (
        <Skeleton className="h-7 w-28" />
      ) : (
        <p
          className={`text-xl font-bold tracking-tight ${
            positive === true
              ? 'text-emerald-600 dark:text-emerald-400'
              : positive === false
              ? 'text-red-500'
              : 'text-zinc-900 dark:text-white'
          }`}
        >
          {value}
        </p>
      )}
    </Card>
  );
}
