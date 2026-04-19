import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { HourlyDataPoint, DailyDataPoint } from '@/types';
import { formatCurrency } from '@/utils/formatters';

const COLORS = {
  before:  '#f97316',
  after:   '#0ea5e9',
  savings: '#10b981',
  cache:   '#8b5cf6',
};

const tooltipStyle = {
  backgroundColor: '#1e2535',
  border: '1px solid #262f42',
  borderRadius: '8px',
  color: '#f1f5f9',
};

// ─── Cost Trend Line Chart ─────────────────────────────────────────────────

interface TrendProps {
  data: HourlyDataPoint[] | DailyDataPoint[];
  xKey: 'hour' | 'date';
}

export function CostTrendChart({ data, xKey }: TrendProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: new Date(xKey === 'hour' ? (d as HourlyDataPoint).hour : (d as DailyDataPoint).date)
      .toLocaleString('en-US', xKey === 'hour'
        ? { hour: '2-digit', minute: '2-digit' }
        : { month: 'short', day: 'numeric' }),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={formatted} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#262f42" />
        <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `$${v.toFixed(3)}`} tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v: number, name: string) => [formatCurrency(v), name]}
        />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
        <Line type="monotone" dataKey="costBefore" name="Before" stroke={COLORS.before} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="costAfter"  name="After"  stroke={COLORS.after}  strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="savings"    name="Saved"  stroke={COLORS.savings} strokeWidth={2} dot={false} strokeDasharray="5 3" />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Before/After Bar Chart ────────────────────────────────────────────────

export function CostComparisonChart({ data, xKey }: TrendProps) {
  const formatted = data.slice(-12).map((d) => ({
    ...d,
    label: new Date(xKey === 'hour' ? (d as HourlyDataPoint).hour : (d as DailyDataPoint).date)
      .toLocaleString('en-US', xKey === 'hour'
        ? { hour: '2-digit' }
        : { month: 'short', day: 'numeric' }),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={formatted} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#262f42" />
        <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `$${v.toFixed(3)}`} tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number, name: string) => [formatCurrency(v), name]} />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
        <Bar dataKey="costBefore" name="Without Optimization" fill={COLORS.before} radius={[3, 3, 0, 0]} />
        <Bar dataKey="costAfter"  name="With Optimization"    fill={COLORS.after}  radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Breakdown Pie Chart ───────────────────────────────────────────────────

interface PieProps {
  cacheHits: number;
  freshRequests: number;
  compressed: number;
}

const PIE_COLORS = ['#8b5cf6', '#0ea5e9', '#10b981'];

export function BreakdownPieChart({ cacheHits, freshRequests, compressed }: PieProps) {
  const pieData = [
    { name: 'Cache Hits',     value: cacheHits      },
    { name: 'Fresh Requests', value: freshRequests   },
    { name: 'Compressed',     value: compressed      },
  ].filter((d) => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
        >
          {pieData.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v: number) => [v, 'Requests']}
        />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
