'use client';

import Link from 'next/link';

export function MiniPlayer() {
  return (
    <div className="fixed bottom-0 left-0 right-0 border-t border-[color:var(--stroke)] bg-[color:var(--surface)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[color:var(--surface-2)]" />
          <div>
            <div className="text-sm tracking-widest">Mini Player</div>
            <div className="text-xs text-[color:var(--muted)]">Control principal está en Dual Player</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dual"
            className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90"
          >
            Abrir
          </Link>
          <Link
            href="/library"
            className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-2 text-sm transition hover:opacity-90"
          >
            Biblioteca
          </Link>
        </div>
      </div>
    </div>
  );
}
