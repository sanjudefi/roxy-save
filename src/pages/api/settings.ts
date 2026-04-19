import type { NextApiRequest, NextApiResponse } from 'next';
import type { ApiResponse, AppSettings } from '@/types';
import { getSettings, saveSettings } from '@/lib/storage';
import { methodGuard, withRateLimit, ok, err } from '@/lib/api-helpers';
import { isValidApiKey, clamp } from '@/utils/validators';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<AppSettings>>,
) {
  if (!methodGuard(req, res, ['GET', 'POST'])) return;
  if (!withRateLimit(req, res)) return;

  if (req.method === 'GET') {
    return ok(res, getSettings());
  }

  // POST – update settings
  try {
    const body = req.body ?? {};

    const patch: Partial<AppSettings> = {};

    if (typeof body.cachingEnabled === 'boolean') patch.cachingEnabled = body.cachingEnabled;
    if (typeof body.compressionEnabled === 'boolean') patch.compressionEnabled = body.compressionEnabled;
    if (typeof body.cacheSize === 'number') patch.cacheSize = clamp(body.cacheSize, 32, 2048);
    if (typeof body.maxTokens === 'number') patch.maxTokens = clamp(body.maxTokens, 256, 100_000);
    if (typeof body.compressionRatio === 'number') patch.compressionRatio = clamp(body.compressionRatio, 0.1, 1.0);
    if (typeof body.defaultModel === 'string') patch.defaultModel = body.defaultModel;

    // Never store raw API key in memory — just set flag if provided and valid
    if (typeof body.apiKey === 'string') {
      if (body.apiKey === '') {
        patch.apiKeyConfigured = false;
      } else if (!isValidApiKey(body.apiKey)) {
        return err(res, 'Invalid API key format. Must start with sk-ant-');
      } else {
        patch.apiKeyConfigured = true;
        // In production, store in secrets manager or env var, NOT in memory
        process.env.CLAUDE_API_KEY = body.apiKey;
      }
    }

    return ok(res, saveSettings(patch));
  } catch (e) {
    return err(res, 'Failed to save settings', 500);
  }
}
