import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { verifyAdmin } from '@/lib/admin-auth';
import { getClientIp } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const writeLimiter = createRateLimiter({ prefix: 'admin-guestbook-write', points: 30, durationSeconds: 60 });
const VALID_ID = /^[A-Za-z0-9_-]{1,128}$/;

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await writeLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  const { id } = await params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: 'Invalid entry ID.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });
  }

  try {
    const ref = adminDb.collection('guestbook').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Guestbook entry not found.' }, { status: 404 });
    }
    await ref.delete();
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('Admin guestbook DELETE error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
