import type { NextApiRequest, NextApiResponse } from 'next';
import type { ApiResponse, RequestRecord } from '@/types';
import { addRequest, getSettings } from '@/lib/storage';
import { optimizeRequest } from '@/lib/claude-optimizer';
import { calculateCost } from '@/utils/calculations';
import { methodGuard, withRateLimit, ok, err } from '@/lib/api-helpers';
import { sanitizeString } from '@/utils/validators';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<RequestRecord>>,
) {
  if (!methodGuard(req, res, ['POST', 'OPTIONS'])) return;
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (!withRateLimit(req, res)) return;

  try {
    const {
      model = 'claude-sonnet-4-6',
      prompt = '',
      inputTokens,
      outputTokens,
      duration = 0,
    } = req.body ?? {};

    const safeModel = sanitizeString(model, 100);
    const safePrompt = sanitizeString(prompt, 4000);
    const inTok = typeof inputTokens === 'number' ? inputTokens : Math.floor(Math.random() * 1000 + 200);
    const outTok = typeof outputTokens === 'number' ? outputTokens : Math.floor(Math.random() * 500 + 100);

    const settings = getSettings();
    const optimization = optimizeRequest(safePrompt, settings);
    const costBefore = calculateCost(safeModel, inTok, outTok);
    const costAfter = costBefore * optimization.costMultiplier;

    const record = addRequest({
      timestamp: new Date().toISOString(),
      model: safeModel as RequestRecord['model'],
      tokensUsed: inTok + outTok,
      inputTokens: inTok,
      outputTokens: outTok,
      costBefore,
      costAfter,
      savings: costBefore - costAfter,
      cacheHit: optimization.cacheHit,
      compressed: optimization.compressed,
      duration,
    });

    ok(res, record, 201);
  } catch (e) {
    err(res, 'Failed to log usage', 500);
  }
}
