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

describe('/api/admin/contacts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401/403 when verifyAdmin fails', async () => {
    mockVerifyAdmin.mockResolvedValue({ ok: false, status: 403, error: 'Forbidden', code: 'not-admin' });
    const { GET } = await import('@/app/api/admin/contacts/route');
    const req = new NextRequest('http://localhost/api/admin/contacts');
    const res = await GET(req);
    expect(res.status).toBe(403);
  });

  it('returns sorted contacts for authorized admin', async () => {
    mockVerifyAdmin.mockResolvedValue({ ok: true, email: 'felich@example.com' });
    mockGetAdminDb.mockReturnValue({
      collection: () => ({
        orderBy: () => ({
          limit: () => ({
            get: async () => ({
              docs: [
                {
                  id: 'msg1',
                  data: () => ({
                    name: 'Recruiter',
                    email: 'hr@company.com',
                    message: 'Let us talk',
                    status: 'unread',
                  }),
                },
              ],
            }),
          }),
        }),
      }),
    });

    const { GET } = await import('@/app/api/admin/contacts/route');
    const req = new NextRequest('http://localhost/api/admin/contacts');
    const res = await GET(req);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.contacts).toHaveLength(1);
    expect(body.contacts[0].status).toBe('unread');
  });

  it('validates status and id on PATCH /api/admin/contacts/[id]', async () => {
    mockVerifyAdmin.mockResolvedValue({ ok: true, email: 'felich@example.com' });
    const { PATCH } = await import('@/app/api/admin/contacts/[id]/route');

    const badStatusReq = new NextRequest('http://localhost/api/admin/contacts/msg1', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'hacked' }),
    });
    const res = await PATCH(badStatusReq, { params: Promise.resolve({ id: 'msg1' }) });
    expect(res.status).toBe(400);
  });

  it('returns 404 on DELETE when document does not exist', async () => {
    mockVerifyAdmin.mockResolvedValue({ ok: true, email: 'felich@example.com' });
    mockGetAdminDb.mockReturnValue({
      collection: () => ({
        doc: () => ({
          get: async () => ({ exists: false }),
        }),
      }),
    });
    const { DELETE } = await import('@/app/api/admin/contacts/[id]/route');
    const req = new NextRequest('http://localhost/api/admin/contacts/missing', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'missing' }) });
    expect(res.status).toBe(404);
  });
});
