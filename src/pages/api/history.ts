import type { NextApiRequest, NextApiResponse } from 'next';
import type { ApiResponse, PaginatedHistory } from '@/types';
import { getRequests } from '@/lib/storage';
import { methodGuard, withRateLimit, ok, err } from '@/lib/api-helpers';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<PaginatedHistory>>,
) {
  if (!methodGuard(req, res, ['GET'])) return;
  if (!withRateLimit(req, res)) return;

  try {
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1', 10));
    const pageSize = Math.min(100, Math.max(5, parseInt((req.query.pageSize as string) ?? '20', 10)));
    const sortField = (req.query.sort as string) ?? 'timestamp';
    const sortDir = (req.query.dir as string) ?? 'desc';
    const filterModel = req.query.model as string | undefined;
    const filterCache = req.query.cache as string | undefined;

    let requests = getRequests();

    if (filterModel) requests = requests.filter((r) => r.model === filterModel);
    if (filterCache === 'hit')  requests = requests.filter((r) => r.cacheHit);
    if (filterCache === 'miss') requests = requests.filter((r) => !r.cacheHit);

    requests = [...requests].sort((a, b) => {
      let va: number | string = 0;
      let vb: number | string = 0;
      if (sortField === 'timestamp') { va = a.timestamp; vb = b.timestamp; }
      else if (sortField === 'cost') { va = a.costAfter; vb = b.costAfter; }
      else if (sortField === 'tokens') { va = a.tokensUsed; vb = b.tokensUsed; }
      else if (sortField === 'savings') { va = a.savings; vb = b.savings; }

      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    const total = requests.length;
    const totalPages = Math.ceil(total / pageSize);
    const data = requests.slice((page - 1) * pageSize, page * pageSize);

    ok(res, { data, total, page, pageSize, totalPages });
  } catch (e) {
    err(res, 'Failed to fetch history', 500);
  }
}
