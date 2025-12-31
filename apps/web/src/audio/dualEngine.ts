export type DualEngineTrack = {
  buffer: AudioBuffer;
};

export type DualEngineState = {
  isPlaying: boolean;
  leftTimeSec: number;
  rightTimeSec: number;
};

type NodeBundle = {
  leftSource?: AudioBufferSourceNode;
  rightSource?: AudioBufferSourceNode;

  leftGain: GainNode;
  rightGain: GainNode;

  masterGain: GainNode;

  merger: ChannelMergerNode;

  startAtCtxTime: number;
  leftStartOffsetSec: number;
  rightStartOffsetSec: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Motor de audio:
 * - Decodifica buffers (AudioBuffer)
 * - Convierte cada track a mono y lo enruta a un canal:
 *   Left -> canal 0, Right -> canal 1 usando ChannelMerger
 */
export class DualAudioEngine {
  private ctx?: AudioContext;
  private nodes?: NodeBundle;

  private leftTrack?: DualEngineTrack;
  private rightTrack?: DualEngineTrack;

  private isPlaying = false;

  async ensureContext(): Promise<AudioContext> {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  async decodeFile(file: Blob): Promise<DualEngineTrack> {
    const ctx = await this.ensureContext();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    return { buffer };
  }

  setLeftTrack(track?: DualEngineTrack) {
    this.leftTrack = track;
  }

  setRightTrack(track?: DualEngineTrack) {
    this.rightTrack = track;
  }

  setVolumes(left: number, right: number) {
    if (!this.nodes) return;
    this.nodes.leftGain.gain.value = clamp(left, 0, 2);
    this.nodes.rightGain.gain.value = clamp(right, 0, 2);
  }

  setMaster(volume: number) {
    if (!this.nodes) return;
    this.nodes.masterGain.gain.value = clamp(volume, 0, 2);
  }

  stop() {
    if (!this.ctx || !this.nodes) {
      this.isPlaying = false;
      return;
    }

    try {
      this.nodes.leftSource?.stop();
      this.nodes.rightSource?.stop();
    } catch {
      // Se ignoran errores de stop
    }

    this.nodes.leftSource = undefined;
    this.nodes.rightSource = undefined;
    this.isPlaying = false;
  }

  /**
   * Play recreando sources desde offsets.
   * Importante: AudioBufferSourceNode no permite "seek" sin recrear.
   */
  async play(options: { leftOffsetSec: number; rightOffsetSec: number; startAligned: boolean }) {
    const ctx = await this.ensureContext();
    this.stop();

    const leftGain = ctx.createGain();
    const rightGain = ctx.createGain();
    const masterGain = ctx.createGain();
    const merger = ctx.createChannelMerger(2);

    masterGain.connect(ctx.destination);

    // Left channel only
    leftGain.connect(merger, 0, 0);
    // Right channel only
    rightGain.connect(merger, 0, 1);

    merger.connect(masterGain);

    const nodes: NodeBundle = {
      leftGain,
      rightGain,
      masterGain,
      merger,
      startAtCtxTime: ctx.currentTime,
      leftStartOffsetSec: options.leftOffsetSec,
      rightStartOffsetSec: options.rightOffsetSec
    };

    if (this.leftTrack) {
      nodes.leftSource = this.createMonoSource(this.leftTrack.buffer);
      nodes.leftSource.connect(leftGain);
    }

    if (this.rightTrack) {
      nodes.rightSource = this.createMonoSource(this.rightTrack.buffer);
      nodes.rightSource.connect(rightGain);
    }

    const now = ctx.currentTime;
    const startAt = now + 0.03; // margen mínimo

    nodes.startAtCtxTime = startAt;

    // Si se quiere alineado, ambos arrancan en el mismo instante, cada uno con su offset.
    // Si no, igual arrancan juntos pero offsets podrían ser independientes.
    nodes.leftSource?.start(startAt, clamp(options.leftOffsetSec, 0, this.leftTrack?.buffer.duration ?? 0));
    nodes.rightSource?.start(startAt, clamp(options.rightOffsetSec, 0, this.rightTrack?.buffer.duration ?? 0));

    this.nodes = nodes;
    this.isPlaying = true;

    const onEnded = () => {
      // Si uno termina, no forzamos stop total; el usuario decide.
      // TODO En V1 se puede agregar "stop when both ended".
    };

    nodes.leftSource?.addEventListener('ended', onEnded);
    nodes.rightSource?.addEventListener('ended', onEnded);
  }

  pause() {
    // Web Audio no tiene pause nativo: se simula deteniendo y guardando offsets en el hook.
    this.stop();
  }

  getTimes(): { leftTimeSec: number; rightTimeSec: number; isPlaying: boolean } {
    if (!this.ctx || !this.nodes || !this.isPlaying) {
      return { leftTimeSec: 0, rightTimeSec: 0, isPlaying: false };
    }

    const elapsed = Math.max(0, this.ctx.currentTime - this.nodes.startAtCtxTime);
    return {
      isPlaying: true,
      leftTimeSec: this.nodes.leftStartOffsetSec + elapsed,
      rightTimeSec: this.nodes.rightStartOffsetSec + elapsed
    };
  }

  getDurations(): { leftDurationSec: number; rightDurationSec: number } {
    return {
      leftDurationSec: this.leftTrack?.buffer.duration ?? 0,
      rightDurationSec: this.rightTrack?.buffer.duration ?? 0
    };
  }

  private createMonoSource(buffer: AudioBuffer): AudioBufferSourceNode {
    if (!this.ctx) throw new Error('AudioContext missing');
    const ctx = this.ctx;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Convertir a mono: se promedian canales (si el buffer es estéreo).
    const splitter = ctx.createChannelSplitter(Math.max(1, buffer.numberOfChannels));
    const sum = ctx.createGain();

    sum.channelCount = 1;
    sum.channelCountMode = 'explicit';
    sum.channelInterpretation = 'speakers';

    source.connect(splitter);

    if (buffer.numberOfChannels === 1) {
      splitter.connect(sum, 0);
    } else {
      const left = ctx.createGain();
      const right = ctx.createGain();
      left.gain.value = 0.5;
      right.gain.value = 0.5;
      splitter.connect(left, 0);
      splitter.connect(right, 1);
      left.connect(sum);
      right.connect(sum);
    }

    // El source no puede "devolver" un node procesado directamente, así que:
    // - devolvemos source
    // - y conectaremos source a left/rightGain,
    // pero necesitamos que pase por sum.
    // Solución: conectamos sum al destino real dentro de play().
    // Para eso, exponemos un node virtual conectando sum al gain final:
    // Aquí hacemos un truco: conectamos sum a un "sink" GainNode y devolvemos ese sink como si fuera el source:
    const sink = ctx.createGain();
    sum.connect(sink);

    // Se conecta el source a través del sink en play():
    // Para mantener la API simple, conectamos sink al gain final (leftGain/rightGain).
    // El source debe arrancar desde aquí.
    // Conectamos sink como entrada, pero necesitamos que el start/stop siga siendo del source:
    // entonces devolvemos el source, pero conectamos source -> splitter -> sum -> sink
    // y en play conectamos *sink* (no source) al gain final.
    //
    // Para no complicar el consumidor, hacemos: source.connect(sink) no sirve (saltaría mono).
    // Así que guardamos sink en (source as any).
    (source as any).__bisoundSink = sink;

    return source;
  }

  /**
   * Obtiene el "sink" mono para conectar a la ruta L o R.
   */
  static getSink(node: AudioBufferSourceNode): AudioNode {
    const sink = (node as any).__bisoundSink as AudioNode | undefined;
    return sink ?? node;
  }
}
