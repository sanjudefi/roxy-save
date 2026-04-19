import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';

interface Props {
  title: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  trend?: number;       // positive = good
  trendLabel?: string;
  color?: 'blue' | 'green' | 'purple' | 'orange';
  index?: number;
}

const COLOR_MAP = {
  blue:   { bg: 'from-brand-900/40 to-brand-800/20', icon: 'text-brand-400', border: 'border-brand-800/50' },
  green:  { bg: 'from-emerald-900/40 to-emerald-800/20', icon: 'text-emerald-400', border: 'border-emerald-800/50' },
  purple: { bg: 'from-violet-900/40 to-violet-800/20', icon: 'text-violet-400', border: 'border-violet-800/50' },
  orange: { bg: 'from-orange-900/40 to-orange-800/20', icon: 'text-orange-400', border: 'border-orange-800/50' },
};

export default function StatsCard({
  title, value, sub, icon: Icon, trend, trendLabel, color = 'blue', index = 0,
}: Props) {
  const c = COLOR_MAP[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
      className={clsx(
        'relative overflow-hidden rounded-xl border p-5 bg-gradient-to-br',
        c.bg, c.border,
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
        <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center bg-white/5', c.icon)}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <p className="text-2xl font-bold text-white tabular-nums">{value}</p>

      {(sub || trend !== undefined) && (
        <div className="mt-2 flex items-center gap-2">
          {trend !== undefined && (
            <span className={clsx(
              'text-xs font-semibold px-1.5 py-0.5 rounded',
              trend >= 0 ? 'text-emerald-400 bg-emerald-900/30' : 'text-red-400 bg-red-900/30',
            )}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {sub && <p className="text-xs text-slate-500">{sub}</p>}
          {trendLabel && <p className="text-xs text-slate-500">{trendLabel}</p>}
        </div>
      )}

      {/* decorative glow */}
      <div className={clsx('absolute -bottom-6 -right-6 w-24 h-24 rounded-full opacity-10 blur-2xl bg-current', c.icon)} />
    </motion.div>
  );
}
