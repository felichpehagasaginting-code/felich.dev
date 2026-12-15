import type { NextRequest } from 'next/server';

export const SAFE_SLUG_RE = /^[a-z0-9_-]{1,100}$/i;

export function isSafeSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && SAFE_SLUG_RE.test(slug);
}

/**
 * Resolve client IP preferring edge-injected headers (cannot be spoofed by clients)
 * before falling back to the rightmost proxy hop of x-forwarded-for.
 */
export function getClientIp(req: NextRequest): string {
  const vercelIp = req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelIp) return vercelIp;

  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const parts = xff.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }

  return 'unknown';
}
