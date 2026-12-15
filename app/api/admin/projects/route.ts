import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { verifyAdmin } from '@/lib/admin-auth';
import { normalizeProject, slugify, validateProject } from '@/lib/projects';
import { getProjectsMerged } from '@/lib/projects-server';
import { getClientIp, isSafeSlug } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const listLimiter = createRateLimiter({ prefix: 'admin-projects-list', points: 300, durationSeconds: 60 });
const writeLimiter = createRateLimiter({ prefix: 'admin-projects-write', points: 20, durationSeconds: 60 });

/** GET — publik: hanya published. Admin: ?all=1 + Bearer token → termasuk draft. */
export async function GET(req: NextRequest) {
  try {
    await listLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  try {
    const wantAll = req.nextUrl.searchParams.get('all') === '1';
    if (wantAll) {
      const auth = await verifyAdmin(req);
      if (!auth.ok) {
        return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
      }
      const adminDb = getAdminDb();
      if (!adminDb) {
        return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });
      }
      const snap = await adminDb.collection('projects').get();
      const firestoreProjects = snap.docs.map((doc) => ({ slug: doc.id, ...doc.data() }));
      if (firestoreProjects.length > 0) {
        return NextResponse.json({ projects: firestoreProjects });
      }
      const projects = await getProjectsMerged({ publishedOnly: false });
      return NextResponse.json({ projects });
    }

    const adminDb = getAdminDb();
    if (!adminDb) {
      const projects = await getProjectsMerged({ publishedOnly: true });
      return NextResponse.json({ projects });
    }

    const snap = await adminDb.collection('projects').where('status', '==', 'published').get();
    const firestoreProjects = snap.docs.map((doc) => ({ slug: doc.id, ...doc.data() }));
    if (firestoreProjects.length > 0) {
      return NextResponse.json({ projects: firestoreProjects });
    }
    const projects = await getProjectsMerged({ publishedOnly: true });
    return NextResponse.json({ projects });
  } catch (err) {
    console.error('Admin projects GET error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

/** POST admin — buat project baru. */
export async function POST(req: NextRequest) {
  try {
    await writeLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const title = typeof body.title === 'string' ? body.title : '';
  const rawSlug = typeof body.slug === 'string' && body.slug.trim() ? body.slug.trim() : title;
  const requestedSlug = slugify(rawSlug);
  if (!requestedSlug || !isSafeSlug(requestedSlug)) {
    return NextResponse.json({ error: 'Title atau slug tidak valid untuk membuat slug.' }, { status: 400 });
  }

  const errors = validateProject({ ...(body as object), title } as Parameters<typeof validateProject>[0]);
  if (errors.length > 0) return NextResponse.json({ error: 'Validation failed.', details: errors }, { status: 400 });

  const adminDb = getAdminDb();
  if (!adminDb) return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });

  try {
    const ref = adminDb.collection('projects').doc(requestedSlug);
    const data = normalizeProject({ ...(body as object), title } as Parameters<typeof normalizeProject>[0]);
    await ref.create({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return NextResponse.json({ success: true, slug: requestedSlug }, { status: 201 });
  } catch (err: unknown) {
    const code = (err as { code?: unknown })?.code;
    const msg = err instanceof Error ? err.message : String(err);
    if (code === 6 || code === 'ALREADY_EXISTS' || /ALREADY_EXISTS/i.test(msg)) {
      return NextResponse.json({ error: `Slug "${requestedSlug}" sudah dipakai.` }, { status: 409 });
    }
    console.error('Admin projects POST error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
