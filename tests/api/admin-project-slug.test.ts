import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';

const mockConsume = vi.fn(() => Promise.resolve());

class MockRateLimiterMemory {
  consume = mockConsume;
}

vi.mock('rate-limiter-flexible', () => ({
  RateLimiterMemory: MockRateLimiterMemory,
}));

const mockVerifyAdmin = vi.fn();

vi.mock('@/lib/admin-auth', () => ({
  verifyAdmin: (...args: unknown[]) => mockVerifyAdmin(...args),
}));

const mockDocGet = vi.fn();
const mockDocSet = vi.fn(() => Promise.resolve());
const mockDocDelete = vi.fn(() => Promise.resolve());
const mockRunTransaction = vi.fn();

vi.mock('@/lib/firebase-admin', () => ({
  getAdminDb: vi.fn(() => ({
    collection: (name: string) => ({
      doc: (id: string) => ({
        _path: `${name}/${id}`,
        get: mockDocGet,
        set: mockDocSet,
        delete: mockDocDelete,
      }),
    }),
    runTransaction: mockRunTransaction,
  })),
}));

vi.mock('firebase-admin/firestore', () => ({
  FieldValue: { serverTimestamp: vi.fn(() => 'mock-ts') },
}));

function makeReq(body: unknown = {}) {
  return {
    json: () => Promise.resolve(body),
    headers: new Map([
      ['x-forwarded-for', '127.0.0.1'],
      ['authorization', 'Bearer test-token'],
    ]),
  } as any;
}

function makeCtx(slug: string) {
  return { params: Promise.resolve({ slug }) };
}

describe('Admin project [slug] API', () => {
  let GET: any;
  let PUT: any;
  let DELETE: any;

  beforeAll(async () => {
    const mod = await import('@/app/api/admin/projects/[slug]/route');
    GET = mod.GET;
    PUT = mod.PUT;
    DELETE = mod.DELETE;
  }, 30000);

  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyAdmin.mockResolvedValue({ ok: true, email: 'admin@example.com' });
  });

  it('rejects invalid slugs on GET/PUT/DELETE with 400', async () => {
    expect((await GET(makeReq(), makeCtx('bad/slug'))).status).toBe(400);
    expect((await PUT(makeReq({ title: 'X', description: 'Y' }), makeCtx('..'))).status).toBe(400);
    expect((await DELETE(makeReq(), makeCtx('a/b'))).status).toBe(400);
  });

  it('GET enforces rate limit and returns 404 when missing', async () => {
    mockDocGet.mockResolvedValueOnce({ exists: false });
    const res = await GET(makeReq(), makeCtx('missing-proj'));
    expect(res.status).toBe(404);

    mockConsume.mockRejectedValueOnce(new Error('limit'));
    const res429 = await GET(makeReq(), makeCtx('missing-proj'));
    expect(res429.status).toBe(429);
  });

  it('PUT rejects non-string fields with 400 instead of 500', async () => {
    mockDocGet.mockResolvedValueOnce({
      exists: true,
      data: () => ({ title: 'Valid', description: 'Desc' }),
    });
    const res = await PUT(makeReq({ gallery: 'not-an-array' }), makeCtx('valid-proj'));
    expect(res.status).toBe(400);
  });

  it('PUT renames slug inside a Firestore transaction', async () => {
    mockDocGet.mockResolvedValueOnce({
      exists: true,
      data: () => ({ title: 'Old Title', description: 'Desc', createdAt: 'old-ts' }),
    });
    mockRunTransaction.mockImplementationOnce(async (fn: any) => {
      const tx = {
        get: vi
          .fn()
          .mockResolvedValueOnce({ exists: true }) // current
          .mockResolvedValueOnce({ exists: false }) // target
          .mockResolvedValueOnce({ exists: true, data: () => ({ count: 5 }) }), // old likes
        set: vi.fn(),
        delete: vi.fn(),
      };
      return fn(tx);
    });

    const res = await PUT(makeReq({ slug: 'new-slug' }), makeCtx('old-slug'));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toEqual({ success: true, slug: 'new-slug', renamed: true });
    expect(mockRunTransaction).toHaveBeenCalled();
  });

  it('DELETE removes project and returns 200', async () => {
    mockDocGet.mockResolvedValueOnce({ exists: true });
    const res = await DELETE(makeReq(), makeCtx('stackway'));
    expect(res.status).toBe(200);
    expect(mockDocDelete).toHaveBeenCalled();
  });
});
