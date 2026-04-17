import React, { useEffect, useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { TableSkeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { tradesApi } from '../lib/api';
import { Trade, SortConfig } from '../types';

const PAGE_SIZE = 15;

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

type SortableKey = keyof Trade;

function SortIcon({ column, sortConfig }: { column: SortableKey; sortConfig: SortConfig | null }) {
  if (!sortConfig || sortConfig.key !== column) return <ChevronsUpDown className="w-3.5 h-3.5 text-zinc-400" />;
  return sortConfig.direction === 'asc'
    ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" />
    : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />;
}

export function TradesPage() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'close_time', direction: 'desc' });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    tradesApi.list()
      .then((res) => setTrades(res.data))
      .catch(() => setTrades([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return trades;
    const q = search.toLowerCase();
    return trades.filter(
      (t) => t.symbol.toLowerCase().includes(q) || t.trade_type.toLowerCase().includes(q)
    );
  }, [trades, search]);

  const sorted = useMemo(() => {
    if (!sortConfig) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortConfig.key];
      const bv = b[sortConfig.key];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortConfig.direction === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key: SortableKey) => {
    setSortConfig((prev) =>
      prev?.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'desc' }
    );
    setPage(1);
  };

  const columns: { key: SortableKey; label: string; sortable: boolean }[] = [
    { key: 'close_time', label: 'Date', sortable: true },
    { key: 'symbol', label: 'Symbol', sortable: true },
    { key: 'trade_type', label: 'Type', sortable: true },
    { key: 'entry_price', label: 'Entry Price', sortable: true },
    { key: 'exit_price', label: 'Exit Price', sortable: true },
    { key: 'profit_loss', label: 'P&L', sortable: true },
    { key: 'duration', label: 'Duration', sortable: true },
  ];

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between gap-4">
        <div className="w-72">
          <Input
            placeholder="Search symbol or type..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <Search className="w-4 h-4" />
          {filtered.length} trade{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      <Card padding="none">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={8} />
          </div>
        ) : sorted.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
              {search ? 'No trades match your search' : 'No trades recorded yet'}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
              {search ? 'Try a different search term' : 'Go to the Dashboard and click Sync Trades'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800">
                    {columns.map((col) => (
                      <th key={col.key} className="text-left px-5 py-3.5">
                        {col.sortable ? (
                          <button
                            onClick={() => toggleSort(col.key)}
                            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                          >
                            {col.label}
                            <SortIcon column={col.key} sortConfig={sortConfig} />
                          </button>
                        ) : (
                          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            {col.label}
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((trade) => (
                    <tr
                      key={trade.id}
                      className="border-b border-zinc-50 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        {new Date(trade.close_time).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-zinc-900 dark:text-white">{trade.symbol}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant={trade.trade_type === 'buy' ? 'success' : 'error'}>
                          {trade.trade_type.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-zinc-700 dark:text-zinc-300">
                        ${trade.entry_price.toFixed(4)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-zinc-700 dark:text-zinc-300">
                        ${trade.exit_price.toFixed(4)}
                      </td>
                      <td className={`px-5 py-3.5 font-semibold font-mono ${trade.profit_loss >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {trade.profit_loss >= 0 ? '+' : ''}${trade.profit_loss.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {formatDuration(trade.duration)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-zinc-100 dark:border-zinc-800">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Page {page} of {totalPages} · {sorted.length} total
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
