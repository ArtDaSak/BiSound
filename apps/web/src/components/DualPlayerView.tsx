'use client';

import { TrackPicker } from '@/components/TrackPicker';
import { useDualEngine, formatTime } from '@/audio/useDualEngine';
import { useEffect, useState } from 'react';
import { loadPlaylists, type Playlist } from '@/lib/storage';
import { listTracks, type Track } from '@/lib/library';

function Slider({
  value,
  min,
  max,
  step,
  onChange
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[color:var(--accent)]"
    />
  );
}

export function DualPlayerView() {
  const { state, actions, ids } = useDualEngine();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('');
  const [filteredTracks, setFilteredTracks] = useState<Track[] | undefined>(undefined);

  useEffect(() => {
    setPlaylists(loadPlaylists());
  }, []);

  useEffect(() => {
    async function load() {
      if (!selectedPlaylistId) {
        setFilteredTracks(undefined);
        return;
      }
      const all = await listTracks();
      const p = playlists.find((x) => x.id === selectedPlaylistId);
      if (!p) {
        setFilteredTracks(undefined);
        return;
      }
      // Filter tracks that are in the playlist
      const subset = all.filter((t) => p.trackIds.includes(t.id));
      setFilteredTracks(subset);
    }
    load();
  }, [selectedPlaylistId, playlists]);

  return (
    <div className="grid gap-4">
      <section className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5 shadow-[var(--shadow)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-2xl tracking-widest">Dual Player</div>
            <div className="mt-2 text-sm text-[color:var(--muted)]">
              Mezcla universal: Track A paneado a <b>L</b>, Track B a <b>R</b>.
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => (state.isPlaying ? actions.pause() : actions.play())}
              className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--prussian-blue)] transition hover:opacity-90"
            >
              {state.isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={() => {
                actions.setLeftOffsetSec(0);
                actions.setRightOffsetSec(0);
              }}
              className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-2 text-sm transition hover:opacity-90"
            >
              Reset offsets
            </button>
          </div>
        </div>

        {/* Playlist Filter */}
        <div className="mt-4 rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-3">
          <div className="mb-2 text-xs uppercase tracking-widest text-[color:var(--muted)]">
            Filtrar tracks por Playlist
          </div>
          <select
            value={selectedPlaylistId}
            onChange={(e) => setSelectedPlaylistId(e.target.value)}
            className="w-full rounded-lg bg-[color:var(--surface)] px-3 py-2 text-sm outline-none border border-[color:var(--stroke)] focus:border-[color:var(--accent)]"
          >
            <option value="">Todas las canciones</option>
            {playlists.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.trackIds.length})
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm tracking-widest">
                <span className="rounded-lg bg-[color:var(--accent-2)] px-2 py-1 text-[color:var(--lavender)]">L</span>{' '}
                Left
              </div>
              <div className="text-xs text-[color:var(--muted)]">{state.leftTitle}</div>
            </div>

            <TrackPicker
              value={ids.leftTrackId}
              onChange={(id) => actions.loadLeft(id)}
              label="Selector de pista izquierda"
              tracks={filteredTracks}
            />

            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
                <span>Volumen</span>
                <span>{state.leftVolume.toFixed(2)}</span>
              </div>
              <Slider value={state.leftVolume} min={0} max={2} step={0.01} onChange={actions.setLeftVolume} />
            </div>

            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
                <span>Offset</span>
                <span>{formatTime(state.leftOffsetSec)}</span>
              </div>
              <Slider
                value={state.leftOffsetSec}
                min={0}
                max={Math.max(state.leftOffsetSec + 1, 600)}
                step={0.1}
                onChange={actions.seekLeft}
              />
            </div>

            <div className="mt-3 text-xs text-[color:var(--muted)]">Tiempo: {formatTime(state.leftTimeSec)}</div>
          </div>

          <div className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm tracking-widest">
                <span className="rounded-lg bg-[color:var(--accent)] px-2 py-1 text-[color:var(--prussian-blue)]">R</span>{' '}
                Right
              </div>
              <div className="text-xs text-[color:var(--muted)]">{state.rightTitle}</div>
            </div>

            <TrackPicker
              value={ids.rightTrackId}
              onChange={(id) => actions.loadRight(id)}
              label="Selector de pista derecha"
              tracks={filteredTracks}
            />

            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
                <span>Volumen</span>
                <span>{state.rightVolume.toFixed(2)}</span>
              </div>
              <Slider value={state.rightVolume} min={0} max={2} step={0.01} onChange={actions.setRightVolume} />
            </div>

            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
                <span>Offset</span>
                <span>{formatTime(state.rightOffsetSec)}</span>
              </div>
              <Slider
                value={state.rightOffsetSec}
                min={0}
                max={Math.max(state.rightOffsetSec + 1, 600)}
                step={0.1}
                onChange={actions.seekRight}
              />
            </div>

            <div className="mt-3 text-xs text-[color:var(--muted)]">Tiempo: {formatTime(state.rightTimeSec)}</div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={state.startAligned}
              onChange={(e) => actions.setStartAligned(e.target.checked)}
              className="accent-[color:var(--accent)]"
            />
            Iniciar alineado
          </label>

          <div className="flex-1" />

          <div className="min-w-60">
            <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
              <span>Master</span>
              <span>{state.masterVolume.toFixed(2)}</span>
            </div>
            <Slider value={state.masterVolume} min={0} max={2} step={0.01} onChange={actions.setMasterVolume} />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[color:var(--stroke)] bg-[color:var(--surface)] p-5">
        <div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">TODO MVP</div>
        <ul className="mt-3 list-disc pl-5 text-sm text-[color:var(--muted)]">
          <li>Scrub con duración real por track (necesita leer duración y limitar slider)</li>
          <li>Botones mute por canal</li>
          <li>Sincronización avanzada (offset en ms + “snap to beat” opcional)</li>
        </ul>
      </section>
    </div>
  );
}
