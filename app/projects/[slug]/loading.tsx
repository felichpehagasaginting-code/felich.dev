export default function ProjectDetailLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 animate-pulse" aria-busy="true">
      <div className="h-10 w-36 rounded-xl bg-[var(--bg-muted)]" />
      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="h-6 w-24 rounded-md bg-[var(--bg-muted)]" />
          <div className="h-6 w-20 rounded-md bg-[var(--bg-muted)]" />
        </div>
        <div className="h-10 w-2/3 rounded-xl bg-[var(--bg-muted)]" />
        <div className="h-16 w-full rounded-xl bg-[var(--bg-muted)]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 h-72 rounded-2xl bg-[var(--bg-muted)]" />
        <div className="h-72 rounded-2xl bg-[var(--bg-muted)]" />
      </div>
    </div>
  );
}
