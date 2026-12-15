import type { NextRequest } from 'next/server';
import { getApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getAdminDb } from '@/lib/firebase-admin';

function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase());
}

export interface AdminAuthResult {
  ok: boolean;
  email?: string;
  uid?: string;
  error?: string;
  status?: number;
  /** 'token-expired' | 'token-invalid' — dipakai client untuk retry / pesan yang tepat. */
  code?: string;
}

function isAllowedOrigin(originHeader: string | null, hostHeader: string | null): boolean {
  if (!originHeader) return true; // Non-browser / server-to-server or same-origin GET without Origin
  try {
    const originUrl = new URL(originHeader);
    if (hostHeader && originUrl.host.toLowerCase() === hostHeader.toLowerCase()) {
      return true;
    }
    const originHost = originUrl.hostname.toLowerCase();
    if (process.env.NODE_ENV !== 'production' && (originHost === 'localhost' || originHost === '127.0.0.1')) {
      return true;
    }
    const vercelHost = process.env.VERCEL_URL?.trim().toLowerCase();
    if (vercelHost && originHost === vercelHost) {
      return true;
    }
    return originHost === 'felich.dev' || originHost === 'www.felich.dev';
  } catch {
    return false;
  }
}

/**
 * Guard untuk semua /api/admin/* routes.
 * Client wajib kirim `Authorization: Bearer <Firebase ID token>`.
 * Server verifikasi token via Admin SDK lalu cocokkan email ke ADMIN_EMAILS.
 */
export async function verifyAdmin(req: NextRequest): Promise<AdminAuthResult> {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!isAllowedOrigin(origin, host)) {
    return { ok: false, error: 'Forbidden: untrusted origin.', status: 403 };
  }

  const allowed = getAdminEmails();
  if (allowed.length === 0) {
    return { ok: false, error: 'ADMIN_EMAILS is not configured.', status: 500 };
  }

  const header = req.headers.get('authorization') ?? '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return { ok: false, error: 'Missing Authorization Bearer token.', status: 401 };
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return { ok: false, error: 'Firebase Admin is not configured.', status: 500 };
  }

  try {
    // App admin bernama 'admin' (dibuat di lib/firebase-admin.ts).
    const app = getApps().find((a) => a.name === 'admin') ?? getApp();
    const decoded = await getAuth(app).verifyIdToken(match[1], true);
    if (decoded.email_verified !== true) {
      return { ok: false, error: 'Forbidden: verified email required.', status: 403 };
    }
    const email = (decoded.email ?? '').toLowerCase();
    if (!isAdminEmail(email)) {
      return { ok: false, error: 'Forbidden: not an admin.', status: 403 };
    }
    return { ok: true, email, uid: decoded.uid };
  } catch (err: unknown) {
    console.error('verifyAdmin error:', err);
    const code = (err as { code?: string })?.code ?? '';
    const msg = err instanceof Error ? err.message : String(err);
    // Bedakan expired vs invalid agar client bisa retry cerdas (refresh token paksa bila expired).
    if (code === 'auth/id-token-expired' || /expired/i.test(msg)) {
      return { ok: false, error: 'Token expired. Please retry.', status: 401, code: 'token-expired' };
    }
    return { ok: false, error: 'Invalid or revoked authentication token.', status: 401, code: 'token-invalid' };
  }
}
