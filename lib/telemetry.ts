import { getUpstashRedis } from '@/lib/rate-limit';

export type TelemetryMetric =
  | 'chat_ok'
  | 'chat_rate_limited'
  | 'chat_error'
  | 'rl_redis_fallback';

export interface DailyTelemetry {
  date: string;
  chat_ok: number;
  chat_rate_limited: number;
  chat_error: number;
  rl_redis_fallback: number;
}

const RETENTION_SECONDS = 60 * 60 * 24 * 30;
const memoryStore = new Map<string, Omit<DailyTelemetry, 'date'>>();

function todayKey(offsetDays = 0): string {
  const d = new Date(Date.now() - offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

function emptyDay(date: string): DailyTelemetry {
  return {
    date,
    chat_ok: 0,
    chat_rate_limited: 0,
    chat_error: 0,
    rl_redis_fallback: 0,
  };
}

function incrementMemory(date: string, metric: TelemetryMetric) {
  const current = memoryStore.get(date) ?? {
    chat_ok: 0,
    chat_rate_limited: 0,
    chat_error: 0,
    rl_redis_fallback: 0,
  };
  current[metric] += 1;
  memoryStore.set(date, current);
}

/**
 * Records a lightweight aggregate counter without storing any user message content.
 * Never throws so hot paths (chat SSE / rate limiter) remain unaffected.
 */
export async function recordTelemetryEvent(metric: TelemetryMetric): Promise<void> {
  const date = todayKey(0);
  const redis = getUpstashRedis();
  if (redis) {
    try {
      const key = `telemetry:${date}`;
      await redis.hincrby(key, metric, 1);
      await redis.expire(key, RETENTION_SECONDS);
      return;
    } catch {
      // Fall back to per-instance memory counter if Redis is unreachable
    }
  }
  incrementMemory(date, metric);
}

export async function getTelemetrySummary(days = 7): Promise<{
  source: 'upstash' | 'memory';
  days: DailyTelemetry[];
}> {
  const safeDays = Math.min(30, Math.max(1, Math.floor(days)));
  const dates = Array.from({ length: safeDays }, (_, i) => todayKey(i));
  const redis = getUpstashRedis();

  if (redis) {
    try {
      const rows = await Promise.all(
        dates.map(async (date) => {
          const raw = await redis.hgetall<Record<string, number | string>>(`telemetry:${date}`);
          if (!raw) return emptyDay(date);
          return {
            date,
            chat_ok: Number(raw.chat_ok ?? 0),
            chat_rate_limited: Number(raw.chat_rate_limited ?? 0),
            chat_error: Number(raw.chat_error ?? 0),
            rl_redis_fallback: Number(raw.rl_redis_fallback ?? 0),
          };
        })
      );
      return { source: 'upstash', days: rows };
    } catch {
      // Fall back to memory
    }
  }

  return {
    source: 'memory',
    days: dates.map((date) => {
      const m = memoryStore.get(date);
      return m ? { date, ...m } : emptyDay(date);
    }),
  };
}
