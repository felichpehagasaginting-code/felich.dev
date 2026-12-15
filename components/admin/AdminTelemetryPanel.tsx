'use client';

import { useCallback, useEffect, useState } from 'react';

interface DailyRow {
  date: string;
  chat_ok: number;
  chat_rate_limited: number;
  chat_error: number;
  rl_redis_fallback: number;
}

type ApiFetch = (path: string, init?: RequestInit) => Promise<Response>;

export default function AdminTelemetryPanel({ apiFetch }: { apiFetch: ApiFetch }) {
  const [source, setSource] = useState<'upstash' | 'memory' | null>(null);
  const [days, setDays] = useState<DailyRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/telemetry');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
      setSource(data.source ?? 'memory');
      setDays((data.days ?? []) as DailyRow[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat telemetry.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const totals = days.reduce(
    (acc, d) => ({
      chat_ok: acc.chat_ok + d.chat_ok,
      chat_rate_limited: acc.chat_rate_limited + d.chat_rate_limited,
      chat_error: acc.chat_error + d.chat_error,
      rl_redis_fallback: acc.rl_redis_fallback + d.rl_redis_fallback,
    }),
    { chat_ok: 0, chat_rate_limited: 0, chat_error: 0, rl_redis_fallback: 0 }
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            AI Chat &amp; Rate-Limit Telemetry (7 Hari Terakhir)
          </h2>
          <p className="text-xs text-[var(--text-muted)] font-mono">
            Storage: {source ?? '—'} · Agregat tanpa menyimpan isi percakapan user
          </p>
        </div>
        <button
          onClick={load}
          className="min-h-[38px] px-3 py-2 text-xs rounded-md border border-[var(--border-default)] hover:border-[var(--brand)]"
        >
          Muat ulang
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger)]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
              <p className="text-[11px] font-mono text-[var(--text-muted)]">Chat Success</p>
              <p className="text-2xl font-display font-bold text-[var(--text-primary)]">{totals.chat_ok}</p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
              <p className="text-[11px] font-mono text-[var(--text-muted)]">429 Rate Limited</p>
              <p className="text-2xl font-display font-bold text-[var(--warning)]">{totals.chat_rate_limited}</p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
              <p className="text-[11px] font-mono text-[var(--text-muted)]">AI / Upstream Errors</p>
              <p className="text-2xl font-display font-bold text-[var(--danger)]">{totals.chat_error}</p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
              <p className="text-[11px] font-mono text-[var(--text-muted)]">Redis Fallbacks</p>
              <p className="text-2xl font-display font-bold text-[var(--text-primary)]">{totals.rl_redis_fallback}</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-default)]">
            <table className="w-full text-left text-xs min-w-[520px]">
              <thead>
                <tr className="bg-[var(--bg-surface)] text-[var(--text-muted)] uppercase text-[10px] tracking-wider">
                  <th className="px-4 py-3">Tanggal (UTC)</th>
                  <th className="px-4 py-3">Chat OK</th>
                  <th className="px-4 py-3">Rate Limited</th>
                  <th className="px-4 py-3">Errors</th>
                  <th className="px-4 py-3">Redis Fallback</th>
                </tr>
              </thead>
              <tbody>
                {days.map((row) => (
                  <tr key={row.date} className="border-t border-[var(--border-default)] bg-[var(--bg-base)]">
                    <td className="px-4 py-2.5 font-mono text-[var(--text-primary)]">{row.date}</td>
                    <td className="px-4 py-2.5 font-mono">{row.chat_ok}</td>
                    <td className="px-4 py-2.5 font-mono">{row.chat_rate_limited}</td>
                    <td className="px-4 py-2.5 font-mono">{row.chat_error}</td>
                    <td className="px-4 py-2.5 font-mono">{row.rl_redis_fallback}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
