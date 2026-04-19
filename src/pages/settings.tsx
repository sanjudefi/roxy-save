import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import SettingsPanel from '@/components/SettingsPanel';
import type { AppSettings } from '@/types';

const DEFAULT_SETTINGS: AppSettings = {
  cachingEnabled: true,
  compressionEnabled: true,
  cacheSize: 256,
  maxTokens: 4096,
  compressionRatio: 0.7,
  defaultModel: 'claude-sonnet-4-6',
  apiKeyConfigured: false,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((j) => { if (j.success) setSettings(j.data); })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(patch: Partial<AppSettings> & { apiKey?: string }) {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.success) setSettings(json.data);
    return json;
  }

  async function handleReset() {
    await fetch('/api/reset', { method: 'POST' });
  }

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-white">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure your Claude API and optimization preferences</p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-600">Loading settings…</div>
        ) : (
          <SettingsPanel
            initial={settings}
            onSave={handleSave}
            onReset={handleReset}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
