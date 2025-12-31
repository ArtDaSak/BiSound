'use client';

import { useEffect, useState } from 'react';
import { listTracks, type Track } from '@/lib/library';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (trackIds: string[]) => void;
  excludeTrackIds?: string[];
};

export function TrackSelectorModal({ isOpen, onClose, onSelect, excludeTrackIds = [] }: Props) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen) {
      listTracks().then((all) => {
        // Filter out tracks that are already in the playlist (optional, per UX)
        // For now we show all but maybe visually disable or just let user add again?
        // Let's filter out excluded ones to avoid duplicates if that's the goal.
        const available = all.filter((t) => !excludeTrackIds.includes(t.id));
        setTracks(available);
        setSelected(new Set());
      });
    }
  }, [isOpen, excludeTrackIds]);

  if (!isOpen) return null;

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function confirm() {
    onSelect(Array.from(selected));
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5 shadow-[var(--shadow)]">
        <div className="flex items-center justify-between">
          <div className="text-lg tracking-widest">Seleccionar Tracks</div>
          <button onClick={onClose} className="text-[color:var(--muted)] hover:text-white">
            ✕
          </button>
        </div>

        <div className="mt-4 max-h-[60vh] overflow-y-auto pr-2">
          {tracks.length === 0 && (
            <div className="text-center text-sm text-[color:var(--muted)]">No hay tracks disponibles.</div>
          )}
          <div className="grid gap-2">
            {tracks.map((t) => {
              const isSelected = selected.has(t.id);
              return (
                <div
                  key={t.id}
                  onClick={() => toggle(t.id)}
                  className={[
                    'cursor-pointer rounded-xl border px-3 py-2 transition',
                    isSelected
                      ? 'border-[color:var(--accent)] bg-[color:var(--surface-2)]'
                      : 'border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]'
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-sm">{t.title}</div>
                    <div
                      className={[
                        'h-4 w-4 rounded-full border',
                        isSelected
                          ? 'bg-[color:var(--accent)] border-[color:var(--accent)]'
                          : 'border-[color:var(--muted)]'
                      ].join(' ')}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-[color:var(--stroke)] px-4 py-2 text-sm transition hover:bg-[color:var(--surface-2)]"
          >
            Cancelar
          </button>
          <button
            onClick={confirm}
            disabled={selected.size === 0}
            className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90 disabled:opacity-50"
          >
            Agregar ({selected.size})
          </button>
        </div>
      </div>
    </div>
  );
}
