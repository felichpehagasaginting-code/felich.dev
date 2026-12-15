'use client';

import { useCallback, useEffect, useState } from 'react';
import ConfirmModal from '@/components/admin/ConfirmModal';

export interface AdminContactItem {
  id: string;
  name: string;
  email: string;
  message: string;
  inquiryType: string;
  budget: string;
  status: 'unread' | 'read' | 'archived';
  createdAt: string | null;
}

export interface AdminGuestbookItem {
  id: string;
  name: string;
  message: string;
  uid: string;
  createdAt: string | null;
}

type ApiFetch = (path: string, init?: RequestInit) => Promise<Response>;

export function AdminContactsPanel({ apiFetch }: { apiFetch: ApiFetch }) {
  const [contacts, setContacts] = useState<AdminContactItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/contacts');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
      setContacts((data.contacts ?? []) as AdminContactItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat contact messages.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (id: string, status: 'unread' | 'read' | 'archived') => {
    setBusyId(id);
    try {
      const res = await apiFetch(`/api/admin/contacts/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? 'Gagal mengubah status.');
      }
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget;
    setDeleteTarget(null);
    setBusyId(id);
    try {
      const res = await apiFetch(`/api/admin/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? 'Gagal menghapus pesan.');
      }
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus pesan.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = contacts.filter((c) => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.message.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama, email, atau isi pesan…"
          className="flex-1 min-w-52 px-3 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md"
          aria-label="Cari kontak"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="px-3 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md"
          aria-label="Filter status kontak"
        >
          <option value="all">Semua ({contacts.length})</option>
          <option value="unread">Unread ({contacts.filter((c) => c.status === 'unread').length})</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>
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
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-[var(--border-default)] text-xs text-[var(--text-muted)]">
          Tidak ada pesan kontak yang cocok.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-primary)]">{c.name}</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded ${
                        c.status === 'unread'
                          ? 'bg-[var(--brand-bg)] text-[var(--brand)] font-bold'
                          : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] font-mono">
                    {c.email}
                    {c.inquiryType ? ` · ${c.inquiryType}` : ''}
                    {c.budget ? ` · ${c.budget}` : ''}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  {c.createdAt ? new Date(c.createdAt).toLocaleString() : '—'}
                </span>
              </div>

              <p className="text-xs text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
                {c.message}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {c.status !== 'read' && (
                  <button
                    disabled={busyId === c.id}
                    onClick={() => updateStatus(c.id, 'read')}
                    className="min-h-[36px] px-3 py-1 text-xs rounded-md border border-[var(--border-default)] hover:border-[var(--brand)] disabled:opacity-50"
                  >
                    Tandai Read
                  </button>
                )}
                {c.status !== 'unread' && (
                  <button
                    disabled={busyId === c.id}
                    onClick={() => updateStatus(c.id, 'unread')}
                    className="min-h-[36px] px-3 py-1 text-xs rounded-md border border-[var(--border-default)] hover:border-[var(--brand)] disabled:opacity-50"
                  >
                    Tandai Unread
                  </button>
                )}
                <button
                  disabled={busyId === c.id}
                  onClick={() => setDeleteTarget(c.id)}
                  className="min-h-[36px] px-3 py-1 text-xs rounded-md border border-[var(--danger-border)] text-[var(--danger)] hover:bg-[var(--danger-bg)] disabled:opacity-50 ml-auto"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus pesan kontak?"
        message="Pesan ini akan dihapus permanen dari Firestore."
        confirmLabel="Hapus"
        cancelLabel="Batal"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminGuestbookPanel({ apiFetch }: { apiFetch: ApiFetch }) {
  const [entries, setEntries] = useState<AdminGuestbookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/guestbook');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
      setEntries((data.entries ?? []) as AdminGuestbookItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat guestbook.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget;
    setDeleteTarget(null);
    setBusyId(id);
    try {
      const res = await apiFetch(`/api/admin/guestbook/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? 'Gagal menghapus entri.');
      }
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus entri.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = entries.filter((e) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return e.name.toLowerCase().includes(q) || e.message.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau pesan guestbook…"
          className="flex-1 min-w-52 px-3 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md"
          aria-label="Cari guestbook"
        />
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
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-[var(--border-default)] text-xs text-[var(--text-muted)]">
          Tidak ada entri guestbook yang cocok.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[var(--text-primary)]">{entry.name}</span>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : '—'}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] break-words">{entry.message}</p>
              </div>
              <button
                disabled={busyId === entry.id}
                onClick={() => setDeleteTarget(entry.id)}
                className="min-h-[36px] px-3 py-1 text-xs rounded-md border border-[var(--danger-border)] text-[var(--danger)] hover:bg-[var(--danger-bg)] disabled:opacity-50 shrink-0 self-end sm:self-center"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus entri guestbook?"
        message="Entri ini akan dihapus permanen dari Firestore."
        confirmLabel="Hapus"
        cancelLabel="Batal"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
