import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { checkUpstashHealth } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

type CheckState = 'ok' | 'unconfigured' | 'error';

function checkFirebaseAdmin(): CheckState {
  const hasEnv = Boolean(
    process.env.FIREBASE_PROJECT_ID?.trim() &&
      process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_PRIVATE_KEY
  );
  if (!hasEnv) return 'unconfigured';
  return getAdminDb() ? 'ok' : 'error';
}

export async function GET() {
  const firebaseAdmin = checkFirebaseAdmin();
  const upstash = await checkUpstashHealth();
  const gemini: CheckState = process.env.GEMINI_API_KEY?.trim() ? 'ok' : 'unconfigured';

  const degraded = firebaseAdmin === 'error' || upstash.status === 'error';

  return NextResponse.json(
    {
      status: degraded ? 'degraded' : 'ok',
      timestamp: new Date().toISOString(),
      checks: {
        firebaseAdmin,
        upstashRedis: upstash.status,
        ...(typeof upstash.latencyMs === 'number' ? { upstashLatencyMs: upstash.latencyMs } : {}),
        gemini,
      },
    },
    {
      status: degraded ? 503 : 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
