import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { verifyAdmin } from '@/lib/admin-auth';
import { normalizeProject, slugify, validateProject } from '@/lib/projects';
import { getClientIp, isSafeSlug } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const readLimiter = createRateLimiter({ prefix: 'admin-project-read', points: 120, durationSeconds: 60 });
const writeLimiter = createRateLimiter({ prefix: 'admin-project-write', points: 30, durationSeconds: 60 });

type Ctx = { params: Promise<{ slug: string }> };

/** GET admin — detail satu project (termasuk draft). */
export async function GET(req: NextRequest, ctx: Ctx) {
  try {
    await readLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  const { slug } = await ctx.params;
  if (!isSafeSlug(slug)) {
    return NextResponse.json({ error: 'Invalid project slug.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });

  try {
    const doc = await adminDb.collection('projects').doc(slug).get();
    if (!doc.exists) return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ slug: doc.id, ...doc.data() });
  } catch (err) {
    console.error('Admin project GET error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

/** PUT admin — update penuh / PATCH parsial satu project. */
export async function PUT(req: NextRequest, ctx: Ctx) {
  try {
    await writeLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  const { slug } = await ctx.params;
  if (!isSafeSlug(slug)) {
    return NextResponse.json({ error: 'Invalid project slug.' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });

  try {
    const ref = adminDb.collection('projects').doc(slug);
    const existing = await ref.get();
    if (!existing.exists) return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });

    const prev = existing.data() ?? {};
    const merged = { ...prev, ...body };
    const title = typeof merged.title === 'string' && merged.title.trim() ? merged.title : String(prev.title ?? '');
    if (!title.trim()) return NextResponse.json({ error: 'Title wajib diisi.' }, { status: 400 });

    const errors = validateProject(merged as Parameters<typeof validateProject>[0]);
    if (errors.length > 0) return NextResponse.json({ error: 'Validation failed.', details: errors }, { status: 400 });

    const data = normalizeProject(merged as Parameters<typeof normalizeProject>[0]);
    const newSlugRaw = typeof body.slug === 'string' ? body.slug.trim() : '';
    const newSlug = newSlugRaw ? slugify(newSlugRaw) || slug : slug;
    if (!isSafeSlug(newSlug)) {
      return NextResponse.json({ error: 'Slug baru tidak valid.' }, { status: 400 });
    }

    if (newSlug !== slug) {
      const targetRef = adminDb.collection('projects').doc(newSlug);
      const oldLikesRef = adminDb.collection('project_likes').doc(slug);
      const newLikesRef = adminDb.collection('project_likes').doc(newSlug);

      const outcome = await adminDb.runTransaction(async (tx) => {
        const currentSnap = await tx.get(ref);
        if (!currentSnap.exists) return 'not-found' as const;
        const targetSnap = await tx.get(targetRef);
        if (targetSnap.exists) return 'conflict' as const;
        const likesSnap = await tx.get(oldLikesRef);

        tx.set(targetRef, {
          ...data,
          createdAt: prev.createdAt ?? FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        tx.delete(ref);
        if (likesSnap.exists) {
          tx.set(newLikesRef, { ...(likesSnap.data() ?? {}), slug: newSlug });
          tx.delete(oldLikesRef);
        }
        return 'renamed' as const;
      });

      if (outcome === 'not-found') return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });
      if (outcome === 'conflict') return NextResponse.json({ error: `Slug "${newSlug}" sudah dipakai.` }, { status: 409 });
      return NextResponse.json({ success: true, slug: newSlug, renamed: true });
    }

    await ref.set({ ...data, createdAt: prev.createdAt ?? FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return NextResponse.json({ success: true, slug });
  } catch (err) {
    console.error('Admin project PUT error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

/** DELETE admin — hapus project (likes counter ikut dibersihkan bila ada). */
export async function DELETE(req: NextRequest, ctx: Ctx) {
  try {
    await writeLimiter.consume(getClientIp(req));
  } catch {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error, code: auth.code }, { status: auth.status ?? 401 });
  }

  const { slug } = await ctx.params;
  if (!isSafeSlug(slug)) {
    return NextResponse.json({ error: 'Invalid project slug.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) return NextResponse.json({ error: 'Firebase Admin is not configured.' }, { status: 500 });

  try {
    const ref = adminDb.collection('projects').doc(slug);
    const existing = await ref.get();
    if (!existing.exists) return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });
    await ref.delete();
    // Bersihkan counter likes agar tidak yatim (best-effort).
    try {
      await adminDb.collection('project_likes').doc(slug).delete();
    } catch {
      /* abaikan */
    }
    return NextResponse.json({ success: true, slug });
  } catch (err) {
    console.error('Admin project DELETE error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
