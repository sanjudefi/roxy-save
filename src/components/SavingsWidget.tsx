import { motion } from 'framer-motion';
import { TrendingDown, DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/formatters';

interface Props {
  totalSavings: number;
  savingsRate: number;     // 0-100
  costBefore: number;
  costAfter: number;
}

export default function SavingsWidget({ totalSavings, savingsRate, costBefore, costAfter }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="relative overflow-hidden rounded-xl border border-emerald-800/50 bg-gradient-to-br from-emerald-900/30 to-emerald-800/10 p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider mb-1">
            Total Cost Savings
          </p>
          <p className="text-4xl font-bold text-white tabular-nums">
            {formatCurrency(totalSavings)}
          </p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-emerald-400 font-semibold text-sm flex items-center gap-1">
              <TrendingDown className="w-4 h-4" />
              {formatPercent(savingsRate)} saved
            </span>
          </div>
        </div>

        <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
          <DollarSign className="w-6 h-6 text-emerald-400" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-xs text-slate-500 mb-1">Without optimization</p>
          <p className="text-lg font-bold text-orange-400 tabular-nums">{formatCurrency(costBefore)}</p>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-xs text-slate-500 mb-1">With optimization</p>
          <p className="text-lg font-bold text-brand-400 tabular-nums">{formatCurrency(costAfter)}</p>
        </div>
      </div>

      {/* Animated glow */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-emerald-500 blur-3xl pointer-events-none"
      />
    </motion.div>
  );
}
