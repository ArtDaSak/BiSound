import Link from 'next/link';

export function HomeView() {
  return (
    <div className="grid gap-4">
      <section className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5 shadow-[var(--shadow)]">
        <div className="text-2xl tracking-widest">Home</div>
        <p className="mt-2 text-[color:var(--muted)]">
          Estilo “music app” con foco en Dual Player. Importa audios en Biblioteca y mezcla L/R.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/library"
            className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90"
          >
            Ir a Biblioteca
          </Link>
          <Link
            href="/dual"
            className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-2 text-sm transition hover:opacity-90"
          >
            Abrir Dual Player
          </Link>
        </div>
      </section>

      <section className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5">
        <div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">Búsqueda</div>
        <div className="mt-3 rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-3 text-sm text-[color:var(--muted)]">
          TODO MVP: búsqueda por nombre en biblioteca y playlists.
        </div>
      </section>
    </div>
  );
}
