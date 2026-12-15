import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetUpstashRedis = vi.fn();

vi.mock('@/lib/rate-limit', () => ({
  getUpstashRedis: () => mockGetUpstashRedis(),
}));

describe('lib/telemetry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('records and reads in-memory telemetry when Upstash is unconfigured', async () => {
    mockGetUpstashRedis.mockReturnValue(null);
    const { recordTelemetryEvent, getTelemetrySummary } = await import('@/lib/telemetry');

    await recordTelemetryEvent('chat_ok');
    await recordTelemetryEvent('chat_rate_limited');
    const summary = await getTelemetrySummary(3);

    expect(summary.source).toBe('memory');
    expect(summary.days).toHaveLength(3);
    expect(summary.days[0].chat_ok).toBeGreaterThanOrEqual(1);
    expect(summary.days[0].chat_rate_limited).toBeGreaterThanOrEqual(1);
  });

  it('writes daily hash with 30-day TTL when Upstash is configured', async () => {
    const hincrby = vi.fn().mockResolvedValue(1);
    const expire = vi.fn().mockResolvedValue(1);
    const hgetall = vi.fn().mockResolvedValue({
      chat_ok: 10,
      chat_rate_limited: 2,
      chat_error: 1,
      rl_redis_fallback: 0,
    });
    mockGetUpstashRedis.mockReturnValue({ hincrby, expire, hgetall });

    const { recordTelemetryEvent, getTelemetrySummary } = await import('@/lib/telemetry');
    await recordTelemetryEvent('chat_ok');
    expect(hincrby).toHaveBeenCalledTimes(1);
    expect(expire).toHaveBeenCalledWith(expect.stringMatching(/^telemetry:\d{4}-\d{2}-\d{2}$/), 2592000);

    const summary = await getTelemetrySummary(2);
    expect(summary.source).toBe('upstash');
    expect(summary.days[0].chat_ok).toBe(10);
    expect(summary.days[0].chat_rate_limited).toBe(2);
  });
});
