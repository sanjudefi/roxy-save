import type { NextApiRequest, NextApiResponse } from 'next';
import { getRequests } from '@/lib/storage';
import { methodGuard, withRateLimit } from '@/lib/api-helpers';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, ['GET'])) return;
  if (!withRateLimit(req, res)) return;

  const requests = getRequests();

  const header = [
    'id',
    'timestamp',
    'model',
    'inputTokens',
    'outputTokens',
    'tokensUsed',
    'costBefore',
    'costAfter',
    'savings',
    'cacheHit',
    'compressed',
    'duration',
  ].join(',');

  const rows = requests.map((r) =>
    [
      r.id,
      r.timestamp,
      r.model,
      r.inputTokens,
      r.outputTokens,
      r.tokensUsed,
      r.costBefore.toFixed(6),
      r.costAfter.toFixed(6),
      r.savings.toFixed(6),
      r.cacheHit,
      r.compressed,
      r.duration,
    ].join(','),
  );

  const csv = [header, ...rows].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="claude-optimizer-export-${Date.now()}.csv"`,
  );
  res.status(200).send(csv);
}
