'use client';

import { useEffect, useState } from 'react';
import { listTracks, type Track } from '@/lib/library';

export function TrackPicker({
  value,
  onChange,
  label,
  tracks
}: {
  value?: string;
  onChange: (id?: string) => void;
  label: string;
  tracks?: Track[];
}) {
  const [allTracks, setAllTracks] = useState<Track[]>([]);


  useEffect(() => {
    // If tracks allow list is provided from parent, use it.
    // Otherwise fetch all from library.
    if (tracks) {
      setAllTracks(tracks);
    } else {
      listTracks().then(setAllTracks);
    }
  }, [tracks]);

  return (
    <div className="grid gap-2">
      <div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">{label}</div>

      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-2 text-sm outline-none"
      >
        <option value="">Sin track</option>
        {allTracks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <div className="text-xs text-[color:var(--muted)]">
        Tip: {tracks ? 'Filtrado por playlist.' : 'importa audios desde Biblioteca.'}
      </div>
    </div>
  );
}
