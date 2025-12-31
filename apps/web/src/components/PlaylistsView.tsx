'use client';

import { useEffect, useState } from 'react';
import {
  loadPlaylists,
  savePlaylists,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
  type Playlist
} from '@/lib/storage';
import { getTrackById } from '@/lib/idb';
import { TrackSelectorModal } from '@/components/TrackSelectorModal';

type TrackMeta = { id: string; title: string };

export function PlaylistsView() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [name, setName] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tracks, setTracks] = useState<TrackMeta[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setPlaylists(loadPlaylists());
  }, []);

  // Cargar info de tracks cuando se selecciona una playlist
  useEffect(() => {
    if (!selectedId) {
      setTracks([]);
      return;
    }
    const playlist = playlists.find((p) => p.id === selectedId);
    if (!playlist) return;

    // Cargar metadatos
    Promise.all(
      playlist.trackIds.map(async (tid) => {
        const r = await getTrackById(tid);
        return r ? { id: r.id, title: r.title } : null;
      })
    ).then((results) => {
      setTracks(results.filter((t) => t !== null) as TrackMeta[]);
    });
  }, [selectedId, playlists]);

  function createPlaylist() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next: Playlist = {
      id: crypto.randomUUID(),
      name: trimmed,
      trackIds: [],
      updatedAt: Date.now()
    };
    const updated = [next, ...playlists];
    setPlaylists(updated);
    savePlaylists(updated);
    setName('');
  }

  function handleAddTracks(ids: string[]) {
    if (!selectedId) return;
    let current = playlists;
    for (const tid of ids) {
      current = addTrackToPlaylist(selectedId, tid);
    }
    setPlaylists(current);
  }

  function handleRemoveTrack(tid: string) {
    if (!selectedId) return;
    const updated = removeTrackFromPlaylist(selectedId, tid);
    setPlaylists(updated);
  }

  const selectedPlaylist = playlists.find((p) => p.id === selectedId);

  return (
    <div className="grid gap-4 md:grid-cols-[300px_1fr] md:items-start">
      <div className="grid gap-4">
        <section className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5 shadow-[var(--shadow)]">
          <div className="text-xl tracking-widest">Crear Playlist</div>
          <div className="mt-4 flex flex-col gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre"
              className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-2 text-sm outline-none"
            />
            <button
              onClick={createPlaylist}
              className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90"
            >
              Crear
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-4">
          <div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">Tus Listas</div>
          <div className="mt-3 grid gap-2">
            {playlists.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={[
                  'flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition',
                  selectedId === p.id
                    ? 'border-[color:var(--accent)] bg-[color:var(--surface-2)]'
                    : 'border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]'
                ].join(' ')}
              >
                <div>
                  <div className="text-sm">{p.name}</div>
                  <div className="text-xs text-[color:var(--muted)]">{p.trackIds.length} tracks</div>
                </div>
              </button>
            ))}
            {!playlists.length && (
              <div className="text-center text-sm text-[color:var(--muted)]">No hay playlists.</div>
            )}
          </div>
        </section>
      </div>

      <div className="min-h-[400px] rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5">
        {selectedId && selectedPlaylist ? (
          <>
            <div className="flex items-center justify-between border-b border-[color:var(--stroke)] pb-4">
              <div>
                <div className="text-2xl tracking-widest">{selectedPlaylist.name}</div>
                <div className="text-sm text-[color:var(--muted)]">
                  Editado: {new Date(selectedPlaylist.updatedAt).toLocaleString()}
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90"
              >
                + Agregar Tracks
              </button>
            </div>

            <div className="mt-4 grid gap-2">
              {tracks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-3"
                >
                  <div className="text-sm">{t.title}</div>
                  <button
                    onClick={() => handleRemoveTrack(t.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Quitar
                  </button>
                </div>
              ))}
              {!tracks.length && (
                <div className="py-8 text-center text-sm text-[color:var(--muted)]">
                  Esta playlist está vacía.
                </div>
              )}
            </div>

            <TrackSelectorModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onSelect={handleAddTracks}
              excludeTrackIds={selectedPlaylist.trackIds}
            />
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[color:var(--muted)]">
            Selecciona una playlist para ver su contenido.
          </div>
        )}
      </div>
    </div>
  );
}
