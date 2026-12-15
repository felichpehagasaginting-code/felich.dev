import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { verifyAdmin } from '@/lib/admin-auth';
import { getClientIp } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const listLimiter = createRateLimiter({ prefix: 'admin-guestbook-list', points: 120, durationSeconds: 60 });

export async function GET(req: NextRequest) {
  try {
    await listLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });
  }

  try {
    const snap = await adminDb
      .collection('guestbook')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    const entries = snap.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        name: String(d.name ?? 'Anonymous'),
        message: String(d.message ?? ''),
        uid: typeof d.uid === 'string' ? d.uid : '',
        createdAt: d.createdAt?.toDate?.()?.toISOString?.() ?? null,
      };
    });

    return NextResponse.json({ entries });
  } catch (err) {
    console.error('Admin guestbook GET error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
