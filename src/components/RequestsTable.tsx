import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpDown, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import type { RequestRecord } from '@/types';
import { formatCurrency, formatDate, formatTokens, formatDuration } from '@/utils/formatters';
import { clsx } from 'clsx';

interface Props {
  requests: RequestRecord[];
}

type SortField = 'timestamp' | 'model' | 'tokensUsed' | 'costAfter' | 'savings';

const PAGE_SIZE = 15;

export default function RequestsTable({ requests }: Props) {
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [filterCache, setFilterCache] = useState<'all' | 'hit' | 'miss'>('all');

  const filtered = requests.filter((r) => {
    if (filterCache === 'hit')  return r.cacheHit;
    if (filterCache === 'miss') return !r.cacheHit;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const va = a[sortField];
    const vb = b[sortField];
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const pageData = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(field: SortField) {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('desc'); }
    setPage(1);
  }

  const th = (label: string, field: SortField) => (
    <th
      className="px-3 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider cursor-pointer hover:text-white select-none"
      onClick={() => toggleSort(field)}
    >
      <span className="flex items-center gap-1">
        {label}
        <ArrowUpDown className={clsx('w-3 h-3', sortField === field ? 'text-brand-400' : 'text-slate-600')} />
      </span>
    </th>
  );

  return (
    <div className="rounded-xl border border-surface-600 bg-surface-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-surface-600 flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-semibold text-white text-sm">Request History</h2>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          {(['all', 'hit', 'miss'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilterCache(f); setPage(1); }}
              className={clsx(
                'px-2.5 py-1 rounded text-xs font-medium transition-colors',
                filterCache === f
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-surface-600',
              )}
            >
              {f === 'all' ? 'All' : f === 'hit' ? 'Cache Hit' : 'Cache Miss'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface-700/50">
            <tr>
              {th('Timestamp', 'timestamp')}
              {th('Model', 'model')}
              {th('Tokens', 'tokensUsed')}
              {th('Cost', 'costAfter')}
              {th('Savings', 'savings')}
              <th className="px-3 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-600/50">
            <AnimatePresence mode="wait">
              {pageData.map((r, i) => (
                <motion.tr
                  key={r.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="hover:bg-surface-700/30 transition-colors"
                >
                  <td className="px-3 py-3 text-slate-400 text-xs font-mono whitespace-nowrap">
                    {formatDate(r.timestamp)}
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-xs font-medium text-brand-300 bg-brand-900/30 px-2 py-0.5 rounded">
                      {r.model.replace('claude-', '').replace('-20241022', '')}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-300 tabular-nums text-xs">
                    {formatTokens(r.tokensUsed)}
                  </td>
                  <td className="px-3 py-3 text-white tabular-nums text-xs font-medium">
                    {formatCurrency(r.costAfter)}
                    <span className="text-slate-600 ml-1 line-through">{formatCurrency(r.costBefore)}</span>
                  </td>
                  <td className="px-3 py-3 text-emerald-400 tabular-nums text-xs font-medium">
                    {r.savings > 0 ? `${formatCurrency(r.savings)}` : '—'}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1 flex-wrap">
                      {r.cacheHit && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-violet-900/40 text-violet-300 border border-violet-700/30">
                          Cache Hit
                        </span>
                      )}
                      {r.compressed && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-brand-900/40 text-brand-300 border border-brand-700/30">
                          Compressed
                        </span>
                      )}
                      {!r.cacheHit && !r.compressed && (
                        <span className="text-[10px] text-slate-500">Fresh</span>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-surface-600 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {sorted.length} requests &middot; page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-surface-600 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-surface-600 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
