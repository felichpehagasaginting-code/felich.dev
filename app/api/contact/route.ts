import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { getDb } from '@/lib/firebase';
import { getClientIp } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 100;
const MAX_EMAIL = 320;
const MAX_MESSAGE = 2000;
const MAX_META = 80;

const rateLimiter = createRateLimiter({
  prefix: 'contact',
  points: 5,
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

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }

    const { name, email, message, inquiryType, budget } = body;
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    if (cleanName.length > MAX_NAME || cleanEmail.length > MAX_EMAIL || cleanMessage.length > MAX_MESSAGE) {
      return NextResponse.json(
        { error: 'Input exceeds maximum allowed length.' },
        { status: 400 }
      );
    }

    if (/[\r\n]/.test(cleanEmail) || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Invalid email address.' },
        { status: 400 }
      );
    }

    // ── Persist to Firestore ──────────────────────────────────────────────────
    // Preferred: Admin SDK (bypasses rules; rate limiting happens in this route).
    // Fallback: client SDK — Firestore rules validate the payload client-side.
    const payload: Record<string, unknown> = {
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      read: false,
    };
    if (typeof inquiryType === 'string' && inquiryType.trim()) {
      payload.inquiryType = inquiryType.trim().slice(0, MAX_META);
    }
    if (typeof budget === 'string' && budget.trim()) {
      payload.budget = budget.trim().slice(0, MAX_META);
    }

    const adminDb = getAdminDb();
    if (adminDb) {
      await adminDb.collection('contact_messages').add({
        ...payload,
        createdAt: FieldValue.serverTimestamp(),
      });
    } else {
      const db = await getDb();
      const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
      await addDoc(collection(db, 'contact_messages'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
