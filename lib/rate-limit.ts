import { RateLimiterMemory } from 'rate-limiter-flexible';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

export interface LimiterOptions {
  prefix: string;
  points: number;
  durationSeconds: number;
}

export interface RateLimiter {
  consume: (key: string) => Promise<void>;
}

let cachedRedis: Redis | null | undefined;

export function getUpstashRedis(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    cachedRedis = null;
    return null;
  }
  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}

export interface UpstashHealthResult {
  status: 'ok' | 'unconfigured' | 'error';
  latencyMs?: number;
}

/**
 * Lightweight Upstash Redis connectivity probe with a short timeout.
 */
export async function checkUpstashHealth(timeoutMs = 1500): Promise<UpstashHealthResult> {
  const redis = getUpstashRedis();
  if (!redis) return { status: 'unconfigured' };

  const start = Date.now();
  try {
    await Promise.race([
      redis.ping(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Upstash ping timeout')), timeoutMs)
      ),
    ]);
    return { status: 'ok', latencyMs: Date.now() - start };
  } catch {
    return { status: 'error' };
  }
}

/**
 * Distributed rate limiter backed by Upstash Redis when configured,
 * falling back to in-memory RateLimiterMemory for local dev / tests.
 */
export function createRateLimiter({ prefix, points, durationSeconds }: LimiterOptions): RateLimiter {
  const memoryLimiter = new RateLimiterMemory({
    points,
    duration: durationSeconds,
  });

  let upstashLimiter: Ratelimit | null | undefined;

  const getUpstashLimiter = (): Ratelimit | null => {
    if (upstashLimiter !== undefined) return upstashLimiter;
    const redis = getUpstashRedis();
    if (!redis) {
      upstashLimiter = null;
      return null;
    }
    upstashLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(points, `${durationSeconds} s`),
      prefix: `rl:${prefix}`,
      analytics: false,
    });
    return upstashLimiter;
  };

  return {
    async consume(key: string): Promise<void> {
      const distributed = getUpstashLimiter();
      if (distributed) {
        try {
          const res = await distributed.limit(key);
          if (!res.success) {
            throw new Error('Rate limit exceeded');
          }
          return;
        } catch (err) {
          if (err instanceof Error && err.message === 'Rate limit exceeded') {
            throw err;
          }
          // Transient Redis outage: degrade gracefully to per-instance memory limiter
          console.warn(`Upstash rate limit fallback (${prefix}):`, err);
          void import('@/lib/telemetry').then(({ recordTelemetryEvent }) =>
            recordTelemetryEvent('rl_redis_fallback')
          );
        }
      }
      await memoryLimiter.consume(key);
    },
  };
}
