import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockVerifyAdmin = vi.fn();
const mockGetAdminDb = vi.fn();

vi.mock('@/lib/admin-auth', () => ({
  verifyAdmin: (...args: unknown[]) => mockVerifyAdmin(...args),
}));

vi.mock('@/lib/firebase-admin', () => ({
  getAdminDb: () => mockGetAdminDb(),
}));

describe('/api/admin/guestbook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('denies unauthenticated GET requests', async () => {
    mockVerifyAdmin.mockResolvedValue({ ok: false, status: 401, error: 'Unauthorized' });
    const { GET } = await import('@/app/api/admin/guestbook/route');
    const req = new NextRequest('http://localhost/api/admin/guestbook');
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it('deletes existing guestbook entry for admin', async () => {
    const deleteMock = vi.fn().mockResolvedValue(undefined);
    mockVerifyAdmin.mockResolvedValue({ ok: true, email: 'felich@example.com' });
    mockGetAdminDb.mockReturnValue({
      collection: () => ({
        doc: () => ({
          get: async () => ({ exists: true }),
          delete: deleteMock,
        }),
      }),
    });

    const { DELETE } = await import('@/app/api/admin/guestbook/[id]/route');
    const req = new NextRequest('http://localhost/api/admin/guestbook/entry1', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'entry1' }) });
    expect(res.status).toBe(200);
    expect(deleteMock).toHaveBeenCalledTimes(1);
  });
});
