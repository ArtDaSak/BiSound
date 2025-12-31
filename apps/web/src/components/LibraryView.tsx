'use client';

import { useEffect, useMemo, useState } from 'react';
import { addLocalTrack, listTracks, type Track } from '@/lib/library';

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5 shadow-[var(--shadow)]">
      {children}
    </div>
  );
}

export function LibraryView() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const total = useMemo(() => tracks.length, [tracks]);

  async function refresh() {
    const all = await listTracks();
    setTracks(all);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const audioFiles = Array.from(files).filter((f) => f.type.startsWith('audio/'));
    for (const file of audioFiles) {
      await addLocalTrack(file);
    }
    await refresh();
  }

  return (
    <div className="grid gap-4">
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-2xl tracking-widest">Biblioteca</div>
            <div className="mt-2 text-sm text-[color:var(--muted)]">
              Importa audios locales para usarlos en Dual Player.
            </div>
            <div className="mt-1 text-xs text-[color:var(--muted)]">Total: {total}</div>
          </div>

          <label className="cursor-pointer rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90">
            Importar
            <input
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>
        </div>

        <div
          className={[
            'mt-4 rounded-xl border border-dashed p-6 text-center transition',
            isDragging ? 'border-[color:var(--accent)] bg-[color:var(--surface-2)]' : 'border-[color:var(--stroke)]'
          ].join(' ')}
          onDragEnter={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDrop={async (e) => {
            e.preventDefault();
            setIsDragging(false);
            await onFiles(e.dataTransfer.files);
          }}
        >
          <div className="text-sm text-[color:var(--muted)]">Arrastra y suelta tus audios aquí</div>
        </div>
      </Card>

      <Card>
        <div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">Tracks</div>
        <div className="mt-3 grid gap-2">
          {tracks.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-3"
            >
              <div>
                <div className="text-sm">{t.title}</div>
                <div className="text-xs text-[color:var(--muted)]">{new Date(t.createdAt).toLocaleString()}</div>
              </div>
              <div className="text-xs text-[color:var(--muted)]">{t.mimeType}</div>
            </div>
          ))}
          {!tracks.length && (
            <div className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-4 text-sm text-[color:var(--muted)]">
              Aún no hay tracks. Importa algunos audios.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
