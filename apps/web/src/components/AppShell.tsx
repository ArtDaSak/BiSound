'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MiniPlayer } from '@/components/MiniPlayer';

function NavItem({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={[
        'rounded-xl px-3 py-2 transition',
        'border border-transparent',
        isActive ? 'bg-[color:var(--surface-2)] border-[color:var(--stroke)]' : 'hover:bg-[color:var(--surface)]',
      ].join(' ')}
    >
      <div className="text-sm tracking-wide">{label}</div>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <div className="flex">
        <aside className="hidden md:flex md:w-72 md:flex-col md:gap-3 md:p-4">
          <div className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-4 shadow-[var(--shadow)]">
            <div className="flex items-center justify-between">
              <div className="text-lg tracking-widest">BiSound</div>
              <div className="text-xs text-[color:var(--muted)]">beta</div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <NavItem href="/" label="Home" />
              <NavItem href="/library" label="Biblioteca" />
              <NavItem href="/playlists" label="Playlists" />
              <NavItem href="/dual" label="Dual Player" />
            </div>
          </div>

          <div className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-4">
            <div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">Tips</div>
            <ul className="mt-3 list-disc pl-5 text-sm text-[color:var(--muted)]">
              <li>Importa audios locales en Biblioteca</li>
              <li>En Dual Player elige L y R</li>
              <li>El audio requiere un click para activarse</li>
            </ul>
          </div>
        </aside>

        <main className="flex-1 p-4 pb-28 md:pb-6">
          <header className="mb-4 flex items-center justify-between rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-4">
            <div className="md:hidden text-lg tracking-widest">BiSound</div>
            <div className="hidden md:block text-xs text-[color:var(--muted)]">Dual L/R Mixer</div>

            <div className="flex gap-2">
              <Link
                href="/dual"
                className="rounded-xl bg-[color:var(--accent)] px-3 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90"
              >
                Ir a Dual Player
              </Link>
            </div>
          </header>

          {children}
        </main>
      </div>

      <MiniPlayer />
    </div>
  );
}
