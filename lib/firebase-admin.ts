import { getApps, initializeApp, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

let _adminDb: Firestore | undefined;

function normalizePrivateKey(raw: string): string {
  return raw
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r/g, '');
}

/**
 * Lazy Firebase Admin SDK initialisation (server-only).
 * Bypasses Firestore security rules — used by API routes that validate
 * and rate-limit requests themselves.
 *
 * Returns `null` when the service-account env vars are not configured or init fails.
 */
export function getAdminDb(): Firestore | null {
  if (_adminDb !== undefined) return _adminDb;

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  try {
    const existing = getApps().find((a) => a.name === 'admin') ?? getApps()[0];
    const app: App =
      existing ??
      initializeApp(
        {
          credential: cert({
            projectId,
            clientEmail,
            privateKey: normalizePrivateKey(privateKey),
          }),
        },
        'admin'
      );
    _adminDb = getFirestore(app);
    return _adminDb;
  } catch (err) {
    console.error('Firebase Admin init error:', err);
    return null;
  }
}
