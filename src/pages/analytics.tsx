import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell,
} from 'recharts';
import DashboardLayout from '@/components/DashboardLayout';
import { useStats } from '@/hooks/useStats';
import { formatCurrency, formatNumber, formatPercent } from '@/utils/formatters';
import { projectMonthlyCost, getModelUsage } from '@/utils/calculations';
import type { TimePeriod } from '@/types';
import { clsx } from 'clsx';
import { TrendingUp, Clock, Award, Target } from 'lucide-react';

const PERIODS: { label: string; value: TimePeriod; hours: number }[] = [
  { label: '24h',    value: '24h', hours: 24   },
  { label: '7 days', value: '7d',  hours: 168  },
  { label: '30 days', value: '30d', hours: 720  },
  { label: 'All time', value: 'all', hours: 8760 },
];

const MODEL_COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f97316', '#f43f5e'];
const TOOLTIP_STYLE = {
  backgroundColor: '#1e2535',
  border: '1px solid #262f42',
  borderRadius: '8px',
  color: '#f1f5f9',
};

export default function AnalyticsPage() {
  const { data, loading, period, setPeriod } = useStats();

  const selectedPeriod = PERIODS.find((p) => p.value === period) ?? PERIODS[0];

  const projection = useMemo(() => {
    if (!data?.requests) return null;
    return projectMonthlyCost(data.requests, selectedPeriod.hours);
  }, [data, selectedPeriod]);

  const modelUsage = useMemo(() => {
    if (!data?.requests) return [];
    return getModelUsage(data.requests);
  }, [data]);

  const hourlyData = useMemo(() => {
    return (data?.hourly ?? []).slice(-24).map((h) => ({
      ...h,
      label: new Date(h.hour).toLocaleTimeString('en-US', { hour: '2-digit' }),
    }));
  }, [data]);

  const s = data?.stats;
  const savingsRate = s && s.costWithoutOptimization > 0
    ? (s.costSavings / s.costWithoutOptimization) * 100
    : 0;

  const insights = useMemo(() => {
    if (!s) return [];
    return [
      {
        icon: Award,
        label: 'Best optimization',
        value: s.cacheHitRate > 30 ? 'Response caching' : 'Token compression',
        color: 'text-emerald-400',
      },
      {
        icon: Target,
        label: 'Avg cost per request',
        value: formatCurrency(s.avgCostAfter),
        color: 'text-brand-400',
      },
      {
        icon: Clock,
        label: 'Requests this period',
        value: formatNumber(s.totalRequests),
        color: 'text-violet-400',
      },
      {
        icon: TrendingUp,
        label: 'Savings rate',
        value: formatPercent(savingsRate),
        color: 'text-orange-400',
      },
    ];
  }, [s, savingsRate]);

  return (
    <DashboardLayout title="Analytics">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">Advanced metrics, projections, and usage insights</p>
        </div>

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
      </div>

      {/* Insights row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {insights.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-xl border border-surface-600 bg-surface-800 p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <item.icon className={clsx('w-4 h-4', item.color)} />
              <p className="text-xs text-slate-500">{item.label}</p>
            </div>
            <p className={clsx('text-xl font-bold', item.color)}>{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Cost Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border border-brand-800/50 bg-gradient-to-br from-brand-900/20 to-surface-800 p-5">
          <h2 className="text-sm font-semibold text-white mb-1">Monthly Cost Projection</h2>
          <p className="text-xs text-slate-500 mb-5">Extrapolated from current {selectedPeriod.label} usage</p>

          {projection ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 mb-1">Projected monthly spend (optimized)</p>
                <p className="text-3xl font-bold text-brand-400">{formatCurrency(projection.projected)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Projected monthly savings</p>
                <p className="text-2xl font-bold text-emerald-400">{formatCurrency(projection.savings)}</p>
              </div>
              <div className="pt-3 border-t border-surface-600">
                <p className="text-xs text-slate-500">
                  Without optimization you&apos;d spend{' '}
                  <span className="text-orange-400 font-medium">
                    {formatCurrency(projection.projected + projection.savings)}
                  </span>{' '}
                  per month.
                </p>
              </div>
            </div>
          ) : (
            <p className="text-slate-600 text-sm">{loading ? 'Loading…' : 'No data'}</p>
          )}
        </div>

        {/* Top models */}
        <div className="rounded-xl border border-surface-600 bg-surface-800 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Top Models Used</h2>
          {modelUsage.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie data={modelUsage} cx="50%" cy="50%" outerRadius={70} dataKey="requests" nameKey="model" paddingAngle={3}>
                    {modelUsage.map((_, i) => (
                      <Cell key={i} fill={MODEL_COLORS[i % MODEL_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [v, 'Requests']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {modelUsage.slice(0, 4).map((m, i) => (
                  <div key={m.model} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: MODEL_COLORS[i] }} />
                    <span className="text-xs text-slate-400 truncate">
                      {m.model.replace('claude-', '').replace('-20241022', '')}
                    </span>
                    <span className="text-xs text-slate-500 ml-auto">{m.percentage.toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-slate-600 text-sm">{loading ? 'Loading…' : 'No data'}</p>
          )}
        </div>
      </div>

      {/* Hourly breakdown */}
      <div className="rounded-xl border border-surface-600 bg-surface-800 p-5 mb-6">
        <h2 className="text-sm font-semibold text-white mb-4">Hourly Request Breakdown (Last 24h)</h2>
        {hourlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={hourlyData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262f42" />
              <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
              <Bar dataKey="requests" name="Requests" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
              <Bar dataKey="cacheHits" name="Cache Hits" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[240px] flex items-center justify-center text-slate-600 text-sm">
            {loading ? 'Loading…' : 'No hourly data available'}
          </div>
        )}
      </div>

      {/* Model cost table */}
      {modelUsage.length > 0 && (
        <div className="rounded-xl border border-surface-600 bg-surface-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-600">
            <h2 className="text-sm font-semibold text-white">Model Cost Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-700/50">
                <tr>
                  {['Model', 'Requests', '% Share', 'Total Cost', 'Avg Cost'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-600/50">
                {modelUsage.map((m, i) => (
                  <tr key={m.model} className="hover:bg-surface-700/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: MODEL_COLORS[i % MODEL_COLORS.length] }} />
                        <span className="text-xs text-brand-300 font-medium">
                          {m.model.replace('claude-', '').replace('-20241022', '')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300 text-xs tabular-nums">{formatNumber(m.requests)}</td>
                    <td className="px-4 py-3 text-slate-300 text-xs tabular-nums">{formatPercent(m.percentage)}</td>
                    <td className="px-4 py-3 text-white text-xs font-medium tabular-nums">{formatCurrency(m.cost)}</td>
                    <td className="px-4 py-3 text-slate-400 text-xs tabular-nums">{formatCurrency(m.cost / m.requests)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
