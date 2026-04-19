import type { NextApiRequest, NextApiResponse } from 'next';
import type { ApiResponse } from '@/types';
import { resetAll } from '@/lib/storage';
import { methodGuard, withRateLimit, ok, err } from '@/lib/api-helpers';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<{ message: string }>>,
) {
  if (!methodGuard(req, res, ['POST'])) return;
  if (!withRateLimit(req, res)) return;

  try {
    resetAll();
    ok(res, { message: 'Statistics reset successfully' });
  } catch (e) {
    err(res, 'Failed to reset statistics', 500);
  }
}
