import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { getClientIp, isSafeSlug } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const ALLOWED_COLLECTIONS = new Set(['blog_views', 'blog_likes', 'project_likes', 'page_views']);

const rateLimiter = createRateLimiter({
  prefix: 'counters',
  points: 30,
  durationSeconds: 60,
});

export async function POST(req: NextRequest) {
  try {
    try {
      await rateLimiter.consume(getClientIp(req));
    } catch {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const { collection, slug } = await req.json();
    if (
      typeof collection !== 'string' ||
      !ALLOWED_COLLECTIONS.has(collection) ||
      !isSafeSlug(slug)
    ) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const adminDb = getAdminDb();
    if (!adminDb) {
      return NextResponse.json(
        { success: true, message: 'Firebase Admin is not configured. Counter skipped.' },
        { status: 200 }
      );
    }

    await adminDb
      .collection(collection)
      .doc(slug)
      .set({ count: FieldValue.increment(1), slug }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Counter API error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
