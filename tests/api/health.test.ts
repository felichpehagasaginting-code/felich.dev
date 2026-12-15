import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockGetAdminDb = vi.fn();
const mockCheckUpstashHealth = vi.fn();

vi.mock('@/lib/firebase-admin', () => ({
  getAdminDb: () => mockGetAdminDb(),
}));

vi.mock('@/lib/rate-limit', () => ({
  checkUpstashHealth: () => mockCheckUpstashHealth(),
}));

describe('GET /api/health', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...origEnv };
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    process.env = origEnv;
  });

  it('returns 200 ok when optional services are unconfigured', async () => {
    mockCheckUpstashHealth.mockResolvedValue({ status: 'unconfigured' });
    const { GET } = await import('@/app/api/health/route');
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.status).toBe('ok');
    expect(body.checks.firebaseAdmin).toBe('unconfigured');
    expect(body.checks.upstashRedis).toBe('unconfigured');
    expect(body.checks.gemini).toBe('unconfigured');
  });

  it('returns 200 ok with latency when all services are healthy', async () => {
    process.env.FIREBASE_PROJECT_ID = 'proj';
    process.env.FIREBASE_CLIENT_EMAIL = 'svc@proj.iam.gserviceaccount.com';
    process.env.FIREBASE_PRIVATE_KEY = 'key';
    process.env.GEMINI_API_KEY = 'gem-key';
    mockGetAdminDb.mockReturnValue({});
    mockCheckUpstashHealth.mockResolvedValue({ status: 'ok', latencyMs: 12 });

    const { GET } = await import('@/app/api/health/route');
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.status).toBe('ok');
    expect(body.checks).toEqual({
      firebaseAdmin: 'ok',
      upstashRedis: 'ok',
      upstashLatencyMs: 12,
      gemini: 'ok',
    });
  });

  it('returns 503 degraded when Upstash Redis check fails', async () => {
    mockCheckUpstashHealth.mockResolvedValue({ status: 'error' });

    const { GET } = await import('@/app/api/health/route');
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body.status).toBe('degraded');
    expect(body.checks.upstashRedis).toBe('error');
  });

  it('returns 503 degraded when Firebase Admin env is set but init fails', async () => {
    process.env.FIREBASE_PROJECT_ID = 'proj';
    process.env.FIREBASE_CLIENT_EMAIL = 'svc@proj.iam.gserviceaccount.com';
    process.env.FIREBASE_PRIVATE_KEY = 'bad-key';
    mockGetAdminDb.mockReturnValue(null);
    mockCheckUpstashHealth.mockResolvedValue({ status: 'ok', latencyMs: 5 });

    const { GET } = await import('@/app/api/health/route');
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body.status).toBe('degraded');
    expect(body.checks.firebaseAdmin).toBe('error');
  });
});
