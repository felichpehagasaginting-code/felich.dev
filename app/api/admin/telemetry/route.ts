import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin-auth';
import { getClientIp } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';
import { getTelemetrySummary } from '@/lib/telemetry';

const limiter = createRateLimiter({ prefix: 'admin-telemetry', points: 60, durationSeconds: 60 });

export async function GET(req: NextRequest) {
  try {
    await limiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  const summary = await getTelemetrySummary(7);
  return NextResponse.json(summary, { headers: { 'Cache-Control': 'no-store' } });
}
