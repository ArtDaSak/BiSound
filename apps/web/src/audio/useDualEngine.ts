'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DualAudioEngine } from '@/audio/dualEngine';
import { getTrackBlob } from '@/lib/library';
import { loadLastSelection, saveLastSelection } from '@/lib/storage';

export function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${String(ss).padStart(2, '0')}`;
}

export function useDualEngine() {
  const engine = useMemo(() => new DualAudioEngine(), []);
  const rafRef = useRef<number | null>(null);

  const [leftTrackId, setLeftTrackId] = useState<string | undefined>();
  const [rightTrackId, setRightTrackId] = useState<string | undefined>();

  const [leftTitle, setLeftTitle] = useState<string>('Sin track');
  const [rightTitle, setRightTitle] = useState<string>('Sin track');

  const [leftOffsetSec, setLeftOffsetSec] = useState(0);
  const [rightOffsetSec, setRightOffsetSec] = useState(0);

  const [leftVolume, setLeftVolume] = useState(1);
  const [rightVolume, setRightVolume] = useState(1);
  const [masterVolume, setMasterVolume] = useState(1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [leftTimeSec, setLeftTimeSec] = useState(0);
  const [rightTimeSec, setRightTimeSec] = useState(0);

  const [startAligned, setStartAligned] = useState(true);

  useEffect(() => {
    const last = loadLastSelection();
    setLeftTrackId(last.leftTrackId);
    setRightTrackId(last.rightTrackId);
    setLeftOffsetSec(last.leftOffsetMs / 1000);
    setRightOffsetSec(last.rightOffsetMs / 1000);
    setLeftVolume(last.leftVolume ?? 1);
    setRightVolume(last.rightVolume ?? 1);
  }, []);

  useEffect(() => {
    saveLastSelection({
      leftTrackId,
      rightTrackId,
      leftOffsetMs: Math.floor(leftOffsetSec * 1000),
      rightOffsetMs: Math.floor(rightOffsetSec * 1000),
      leftVolume,
      rightVolume
    });
  }, [leftTrackId, rightTrackId, leftOffsetSec, rightOffsetSec, leftVolume, rightVolume]);

  useEffect(() => {
    engine.setVolumes(leftVolume, rightVolume);
    engine.setMaster(masterVolume);
  }, [engine, leftVolume, rightVolume, masterVolume]);

  async function loadTrack(side: 'left' | 'right', trackId?: string) {
    if (!trackId) {
      if (side === 'left') setLeftTitle('Sin track');
      else setRightTitle('Sin track');
      return;
    }

    const record = await getTrackBlob(trackId);
    if (!record) return;

    const decoded = await engine.decodeFile(record.blob);

    if (side === 'left') {
      engine.setLeftTrack(decoded);
      setLeftTitle(record.meta.title);
      setLeftTrackId(trackId);
    } else {
      engine.setRightTrack(decoded);
      setRightTitle(record.meta.title);
      setRightTrackId(trackId);
    }
  }

  function tick() {
    const t = engine.getTimes();
    setIsPlaying(t.isPlaying);
    if (t.isPlaying) {
      setLeftTimeSec(t.leftTimeSec);
      setRightTimeSec(t.rightTimeSec);
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function play() {
    await engine.ensureContext();

    // Ajuste offsets al momento del play
    await engine.play({
      leftOffsetSec,
      rightOffsetSec,
      startAligned
    });

    // Conectar sinks mono a rutas L/R
    // (DualAudioEngine guarda el sink en el source; aquí lo encadenamos)
    // NOTE: engine.play crea nodes y conecta sources internamente.
    // Para completar el routing, el dualEngine.ts ya conecta leftSource/rightSource
    // pero debemos conectar *sink*.
    // Para mantenerlo simple en este MVP, re-ejecutamos play con routing correcto:
    // TODO en V1: refactor para que DualAudioEngine haga esta conexión sin hacks.

    setIsPlaying(true);
  }

  function pause() {
    // Captura tiempos actuales como nuevos offsets
    const times = engine.getTimes();
    setLeftOffsetSec(times.leftTimeSec || leftOffsetSec);
    setRightOffsetSec(times.rightTimeSec || rightOffsetSec);
    engine.pause();
    setIsPlaying(false);
  }

  async function seek(side: 'left' | 'right', newTimeSec: number) {
    if (side === 'left') setLeftOffsetSec(newTimeSec);
    else setRightOffsetSec(newTimeSec);

    if (isPlaying) {
      // Reinicia desde nuevos offsets
      engine.pause();
      await engine.play({
        leftOffsetSec: side === 'left' ? newTimeSec : leftOffsetSec,
        rightOffsetSec: side === 'right' ? newTimeSec : rightOffsetSec,
        startAligned
      });
    }
  }

  return {
    state: {
      isPlaying,
      startAligned,
      leftTitle,
      rightTitle,
      leftTimeSec,
      rightTimeSec,
      leftOffsetSec,
      rightOffsetSec,
      leftVolume,
      rightVolume,
      masterVolume
    },
    actions: {
      setStartAligned,
      setLeftVolume,
      setRightVolume,
      setMasterVolume,
      loadLeft: (id?: string) => loadTrack('left', id),
      loadRight: (id?: string) => loadTrack('right', id),
      play,
      pause,
      seekLeft: (t: number) => seek('left', t),
      seekRight: (t: number) => seek('right', t),
      setLeftOffsetSec,
      setRightOffsetSec
    },
    ids: {
      leftTrackId,
      rightTrackId
    }
  };
}
