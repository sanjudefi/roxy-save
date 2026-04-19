import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Eye, EyeOff, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';
import type { AppSettings, ClaudeModel } from '@/types';
import { clsx } from 'clsx';

interface Props {
  initial: AppSettings;
  onSave: (s: Partial<AppSettings> & { apiKey?: string }) => Promise<unknown>;
  onReset: () => Promise<void>;
}

const MODELS: ClaudeModel[] = [
  'claude-opus-4-7',
  'claude-opus-4-6',
  'claude-sonnet-4-6',
  'claude-haiku-4-5',
  'claude-3-5-sonnet-20241022',
  'claude-3-5-haiku-20241022',
];

type Msg = { type: 'success' | 'error'; text: string };

export default function SettingsPanel({ initial, onSave, onReset }: Props) {
  const [form, setForm] = useState(initial);
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => { setForm(initial); }, [initial]);

  function flash(type: Msg['type'], text: string) {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 4000);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload: Partial<AppSettings> & { apiKey?: string } = { ...form };
      if (apiKey) payload.apiKey = apiKey;
      const res: any = await onSave(payload);
      if (res?.success === false) flash('error', res.error ?? 'Save failed');
      else { flash('success', 'Settings saved!'); setApiKey(''); }
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!confirmReset) { setConfirmReset(true); return; }
    setResetting(true);
    setConfirmReset(false);
    try {
      await onReset();
      flash('success', 'Statistics cleared!');
    } finally {
      setResetting(false);
    }
  }

  const section = (title: string, children: React.ReactNode) => (
    <div className="rounded-xl border border-surface-600 bg-surface-800 p-5">
      <h3 className="text-sm font-semibold text-white mb-4">{title}</h3>
      {children}
    </div>
  );

  const toggle = (label: string, key: keyof AppSettings, desc?: string) => (
    <div className="flex items-center justify-between py-3 border-b border-surface-600/50 last:border-0">
      <div>
        <p className="text-sm text-slate-200">{label}</p>
        {desc && <p className="text-xs text-slate-500 mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={() => setForm((f) => ({ ...f, [key]: !f[key as keyof typeof f] }))}
        className={clsx(
          'relative w-10 h-5 rounded-full transition-colors',
          form[key] ? 'bg-brand-500' : 'bg-surface-500',
        )}
      >
        <span className={clsx(
          'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow',
          form[key] ? 'translate-x-5' : 'translate-x-0.5',
        )} />
      </button>
    </div>
  );

  const slider = (label: string, key: 'cacheSize' | 'maxTokens' | 'compressionRatio', min: number, max: number, step: number, fmt: (v: number) => string) => (
    <div className="py-3 border-b border-surface-600/50 last:border-0">
      <div className="flex justify-between mb-2">
        <p className="text-sm text-slate-200">{label}</p>
        <span className="text-sm font-mono text-brand-400">{fmt(form[key] as number)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={form[key] as number}
        onChange={(e) => setForm((f) => ({ ...f, [key]: parseFloat(e.target.value) }))}
        className="w-full h-1.5 rounded-full accent-brand-500 cursor-pointer bg-surface-600"
      />
      <div className="flex justify-between text-xs text-slate-600 mt-1">
        <span>{fmt(min)}</span><span>{fmt(max)}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={clsx(
              'flex items-center gap-3 px-4 py-3 rounded-lg border text-sm',
              msg.type === 'success'
                ? 'bg-emerald-900/30 border-emerald-700/50 text-emerald-300'
                : 'bg-red-900/30 border-red-700/50 text-red-300',
            )}
          >
            {msg.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>

      {section('API Configuration', (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1.5">Claude API Key</label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={form.apiKeyConfigured ? 'sk-ant-••••• (configured)' : 'sk-ant-api03-...'}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 pr-10"
              />
              <button
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {form.apiKeyConfigured && (
              <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> API key configured
              </p>
            )}
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1.5">Default Model</label>
            <select
              value={form.defaultModel}
              onChange={(e) => setForm((f) => ({ ...f, defaultModel: e.target.value as ClaudeModel }))}
              className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      ))}

      {section('Optimization Settings', (
        <>
          {toggle('Enable Caching', 'cachingEnabled', 'Cache identical prompts to reduce API calls')}
          {toggle('Enable Compression', 'compressionEnabled', 'Compress token usage via smart truncation')}
          {slider('Cache Size', 'cacheSize', 32, 2048, 32, (v) => `${v} MB`)}
          {slider('Max Tokens', 'maxTokens', 256, 16384, 256, (v) => v.toLocaleString())}
          {slider('Compression Ratio', 'compressionRatio', 0.1, 1.0, 0.05, (v) => `${(v * 100).toFixed(0)}%`)}
        </>
      ))}

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving…' : 'Save Settings'}
        </button>

        <button
          onClick={handleReset}
          disabled={resetting}
          className={clsx(
            'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
            confirmReset
              ? 'bg-red-600 hover:bg-red-500 text-white'
              : 'bg-surface-600 hover:bg-surface-500 text-slate-300',
          )}
        >
          <RotateCcw className="w-4 h-4" />
          {confirmReset ? 'Confirm Reset?' : 'Reset Stats'}
        </button>
      </div>
    </div>
  );
}
