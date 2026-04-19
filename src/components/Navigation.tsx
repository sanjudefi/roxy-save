import Link from 'next/link';
import { useRouter } from 'next/router';
import { BarChart3, Settings, LineChart, Zap } from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { href: '/',          label: 'Dashboard', icon: BarChart3 },
  { href: '/analytics', label: 'Analytics', icon: LineChart },
  { href: '/settings',  label: 'Settings',  icon: Settings },
];

export default function Navigation() {
  const { pathname } = useRouter();

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-surface-600 bg-surface-800">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-white text-sm tracking-tight">
          Claude Cost Optimizer
        </span>
      </div>

      <div className="flex items-center gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-surface-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-surface-700',
            )}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        ))}
      </div>

      <div className="w-32 hidden lg:flex items-center justify-end">
        <span className="text-xs text-slate-500">v1.0.0</span>
      </div>
    </nav>
  );
}
