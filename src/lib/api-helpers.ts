import type { NextApiRequest, NextApiResponse } from 'next';
import type { ApiResponse } from '@/types';
import { checkRateLimit } from './storage';

export function getClientIp(req: NextApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress ?? '127.0.0.1';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withRateLimit(req: NextApiRequest, res: NextApiResponse<any>, maxRpm?: number): boolean {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip, maxRpm)) {
    res.status(429).json({ success: false, error: 'Too many requests. Please slow down.' });
    return false;
  }
  return true;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function methodGuard(req: NextApiRequest, res: NextApiResponse<any>, allowed: string[]): boolean {
  if (!allowed.includes(req.method ?? '')) {
    res.setHeader('Allow', allowed.join(', '));
    res.status(405).json({ success: false, error: `Method ${req.method} not allowed` });
    return false;
  }
  return true;
}

export function ok<T>(res: NextApiResponse<ApiResponse<T>>, data: T, status = 200) {
  return res.status(status).json({ success: true, data });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function err(res: NextApiResponse<any>, message: string, status = 400) {
  return res.status(status).json({ success: false, error: message });
}
