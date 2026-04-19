export function isValidApiKey(key: string): boolean {
  return typeof key === 'string' && key.startsWith('sk-ant-') && key.length > 20;
}

export function isPositiveInteger(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n > 0;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function sanitizeString(s: unknown, maxLen = 500): string {
  if (typeof s !== 'string') return '';
  return s.slice(0, maxLen).replace(/[<>]/g, '');
}
