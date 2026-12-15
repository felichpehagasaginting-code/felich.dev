import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { verifyAdmin } from '@/lib/admin-auth';
import { getClientIp } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const writeLimiter = createRateLimiter({ prefix: 'admin-contacts-write', points: 30, durationSeconds: 60 });
const VALID_ID = /^[A-Za-z0-9_-]{1,128}$/;
const VALID_STATUSES = new Set(['unread', 'read', 'archived']);

export async function PATCH(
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
    return NextResponse.json({ error: 'Invalid contact ID.' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const status = typeof body.status === 'string' ? body.status : '';
  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: 'Status must be unread, read, or archived.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });
  }

  try {
    const ref = adminDb.collection('contact_messages').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Contact message not found.' }, { status: 404 });
    }
    await ref.update({
      status,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ ok: true, id, status });
  } catch (err) {
    console.error('Admin contacts PATCH error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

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
    return NextResponse.json({ error: 'Invalid contact ID.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });
  }

  try {
    const ref = adminDb.collection('contact_messages').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Contact message not found.' }, { status: 404 });
    }
    await ref.delete();
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('Admin contacts DELETE error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
