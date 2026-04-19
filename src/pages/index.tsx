import { useState } from 'react';
import { Activity, TrendingDown, Zap, Database, RefreshCw, Download } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import StatsCard from '@/components/StatsCard';
import SavingsWidget from '@/components/SavingsWidget';
import { CostTrendChart, CostComparisonChart, BreakdownPieChart } from '@/components/UsageChart';
import RequestsTable from '@/components/RequestsTable';
import { useStats } from '@/hooks/useStats';
import { formatNumber, formatPercent, formatTokens } from '@/utils/formatters';
import type { TimePeriod } from '@/types';
import { clsx } from 'clsx';

const PERIODS: { label: string; value: TimePeriod }[] = [
  { label: '24h',    value: '24h' },
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' },
  { label: 'All time', value: 'all' },
];

export default function DashboardPage() {
  const { data, loading, error, period, setPeriod, refresh } = useStats();
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch('/api/export');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `claude-optimizer-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  const s = data?.stats;
  const savingsRate = s && s.costWithoutOptimization > 0
    ? (s.costSavings / s.costWithoutOptimization) * 100
    : 0;
  const compressed = data?.requests.filter((r) => r.compressed).length ?? 0;

  return (
    <DashboardLayout title="Dashboard">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">API Cost Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time monitoring of Claude API usage and optimization</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-surface-700 border border-surface-600 rounded-lg p-1">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={clsx(
                  'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                  period === p.value
                    ? 'bg-brand-600 text-white shadow'
                    : 'text-slate-400 hover:text-white',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={refresh}
            disabled={loading}
            className="p-2 rounded-lg bg-surface-700 border border-surface-600 text-slate-400 hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw className={clsx('w-4 h-4', loading && 'animate-spin')} />
          </button>

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-700 border border-surface-600 text-slate-300 hover:text-white text-xs font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-red-900/30 border border-red-700/50 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard
          title="Total Requests"
          value={formatNumber(s?.totalRequests ?? 0)}
          sub="API calls processed"
          icon={Activity}
          color="blue"
          index={0}
        />
        <StatsCard
          title="Cache Hit Rate"
          value={formatPercent(s?.cacheHitRate ?? 0)}
          sub={`${formatNumber(s?.cachedResponses ?? 0)} cached`}
          icon={Database}
          color="purple"
          index={1}
        />
        <StatsCard
          title="Tokens Compressed"
          value={formatTokens(s?.tokensCompressed ?? 0)}
          sub="token reduction"
          icon={Zap}
          color="orange"
          index={2}
        />
        <StatsCard
          title="Cost Saved"
          value={`$${(s?.costSavings ?? 0).toFixed(2)}`}
          sub={`${savingsRate.toFixed(1)}% reduction`}
          icon={TrendingDown}
          trend={savingsRate}
          color="green"
          index={3}
        />
      </div>

      {/* Main content: savings widget + charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-1">
          <SavingsWidget
            totalSavings={s?.costSavings ?? 0}
            savingsRate={savingsRate}
            costBefore={s?.costWithoutOptimization ?? 0}
            costAfter={s?.costWithOptimization ?? 0}
          />
        </div>

        <div className="lg:col-span-2 rounded-xl border border-surface-600 bg-surface-800 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Cost Trend (Last 24h)</h2>
          {data?.hourly ? (
            <CostTrendChart data={data.hourly} xKey="hour" />
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-600 text-sm">
              {loading ? 'Loading…' : 'No data'}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border border-surface-600 bg-surface-800 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Before vs After Optimization</h2>
          {data?.hourly ? (
            <CostComparisonChart data={data.hourly} xKey="hour" />
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-600 text-sm">
              {loading ? 'Loading…' : 'No data'}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-surface-600 bg-surface-800 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Request Breakdown</h2>
          {s ? (
            <BreakdownPieChart
              cacheHits={s.cachedResponses}
              freshRequests={s.totalRequests - s.cachedResponses - compressed}
              compressed={compressed}
            />
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-600 text-sm">
              {loading ? 'Loading…' : 'No data'}
            </div>
          )}
        </div>
      </div>

      {/* Request History */}
      {data?.requests ? (
        <RequestsTable requests={data.requests} />
      ) : loading ? (
        <div className="rounded-xl border border-surface-600 bg-surface-800 p-8 text-center text-slate-600">
          Loading request history…
        </div>
      ) : null}
    </DashboardLayout>
  );
}
