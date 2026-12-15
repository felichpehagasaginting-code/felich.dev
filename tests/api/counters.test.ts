import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';

const mockConsume = vi.fn(() => Promise.resolve());

class MockRateLimiterMemory {
  consume = mockConsume;
}

vi.mock('rate-limiter-flexible', () => ({
  RateLimiterMemory: MockRateLimiterMemory,
}));

const mockSet = vi.fn(() => Promise.resolve());
const mockDoc = vi.fn(() => ({ set: mockSet }));
const mockCollection = vi.fn(() => ({ doc: mockDoc }));

vi.mock('@/lib/firebase-admin', () => ({
  getAdminDb: vi.fn(() => ({
    collection: mockCollection,
  })),
}));

vi.mock('firebase-admin/firestore', () => ({
  FieldValue: { increment: vi.fn((n: number) => ({ _inc: n })) },
}));

function makeReq(body: unknown) {
  return {
    json: () => Promise.resolve(body),
    headers: new Map([['x-forwarded-for', '127.0.0.1']]),
  } as any;
}

describe('Counters API Route', () => {
  let POST: any;

  beforeAll(async () => {
    const mod = await import('@/app/api/counters/route');
    POST = mod.POST;
  }, 30000);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unknown collection names', async () => {
    const res = await POST(makeReq({ collection: 'users', slug: 'home' }));
    expect(res.status).toBe(400);
  });

  it('rejects Firestore path injection slugs with slashes or dots', async () => {
    const resSlash = await POST(makeReq({ collection: 'blog_views', slug: 'a/b/c' }));
    expect(resSlash.status).toBe(400);

    const resTraversal = await POST(makeReq({ collection: 'blog_views', slug: '../secret' }));
    expect(resTraversal.status).toBe(400);
    expect(mockSet).not.toHaveBeenCalled();
  });

  it('increments valid collection and slug', async () => {
    const res = await POST(makeReq({ collection: 'blog_views', slug: 'my-post-1' }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(mockCollection).toHaveBeenCalledWith('blog_views');
    expect(mockDoc).toHaveBeenCalledWith('my-post-1');
    expect(mockSet).toHaveBeenCalled();
  });

  it('returns 429 when rate limited', async () => {
    mockConsume.mockRejectedValueOnce(new Error('limit'));
    const res = await POST(makeReq({ collection: 'page_views', slug: 'home' }));
    expect(res.status).toBe(429);
  });
});
