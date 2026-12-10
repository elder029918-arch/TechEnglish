"use client";
import { onSpeechActivity, speechActivity } from "@/lib/speech/activity";
import { brownNoise, duckLevel, normalize, pinkNoise, seamlessLoop, volumeToGain, whiteNoise } from "./noise";

export type FocusKind = "marron" | "rosa" | "lluvia" | "binaural";

export interface FocusSoundInfo {
  kind: FocusKind;
  label: string;
  description: string;
}

export const FOCUS_SOUNDS: FocusSoundInfo[] = [
  { kind: "marron", label: "Ruido marrón", description: "Grave y parejo, como un río lejano. El que más tapa las distracciones." },
  { kind: "rosa", label: "Ruido rosa", description: "Más suave y aireado, como una cascada." },
  { kind: "lluvia", label: "Lluvia", description: "Lluvia constante sobre un techo." },
  { kind: "binaural", label: "Ondas binaurales", description: "Experimental: solo con audífonos. La evidencia científica es débil; quédate con él solo si te sirve." },
];

export function isFocusKind(v: string): v is FocusKind {
  return FOCUS_SOUNDS.some((s) => s.kind === v);
}

export interface FocusState {
  playing: boolean;
  kind: FocusKind | null;
}

const OFF: FocusState = { playing: false, kind: null };
let state: FocusState = OFF;
const subscribers = new Set<() => void>();

export function focusState(): FocusState {
  return state;
}
export function serverFocusState(): FocusState {
  return OFF;
}
export function subscribeFocus(cb: () => void): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}
function setState(next: FocusState) {
  state = next;
  subscribers.forEach((cb) => cb());
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sources: (AudioScheduledSourceNode | null)[] = [];
let volume = 0.4;
let duck = 1;
let unduckTimer: ReturnType<typeof setTimeout> | null = null;
let wired = false;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

/** Ganancia final: volumen elegido × lo que permita la voz en ese momento. */
function applyGain(timeConstant: number) {
  if (!ctx || !master || !state.playing) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.setTargetAtTime(volumeToGain(volume) * duck, now, timeConstant);
}

function wireOnce() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  duck = duckLevel(speechActivity());
  onSpeechActivity((a) => {
    const target = duckLevel(a);
    if (unduckTimer) clearTimeout(unduckTimer);
    unduckTimer = null;
    if (target < duck) {
      // Se aparta enseguida para no meterse en el micrófono ni tapar la voz.
      duck = target;
      applyGain(0.03);
    } else if (target > duck) {
      // Vuelve despacio y con un respiro, para no subir y bajar entre frase y frase.
      unduckTimer = setTimeout(() => {
        duck = target;
        applyGain(0.6);
      }, 700);
    }
  });
  // Si sales de la app o cambias de pestaña, se pausa; al volver sigue.
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !state.playing) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  });
}

function noiseSource(c: AudioContext, make: (n: number) => Float32Array, seconds = 8): AudioBufferSourceNode {
  const n = Math.floor(c.sampleRate * seconds);
  const fade = Math.floor(c.sampleRate * 0.5);
  const buf = c.createBuffer(2, n - fade, c.sampleRate);
  // Cada oído recibe un ruido distinto: suena más amplio y natural.
  for (let ch = 0; ch < 2; ch++) buf.copyToChannel(normalize(seamlessLoop(make(n), fade)) as Float32Array<ArrayBuffer>, ch);
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  return src;
}

function gain(c: AudioContext, value: number): GainNode {
  const g = c.createGain();
  g.gain.value = value;
  return g;
}

function filter(c: AudioContext, type: BiquadFilterType, frequency: number, q = 0.7): BiquadFilterNode {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = frequency;
  f.Q.value = q;
  return f;
}

/** Arma el sonido elegido y lo conecta a `out`. Devuelve las fuentes para poder detenerlas. */
function build(c: AudioContext, kind: FocusKind, out: AudioNode): AudioScheduledSourceNode[] {
  switch (kind) {
    case "marron": {
      const s = noiseSource(c, brownNoise);
      s.connect(out);
      return [s];
    }
    case "rosa": {
      const s = noiseSource(c, pinkNoise);
      s.connect(gain(c, 0.8)).connect(out);
      return [s];
    }
    case "lluvia": {
      // Fondo grave + siseo agudo que respira despacio (gotas sobre el techo).
      const bed = noiseSource(c, brownNoise);
      bed.connect(filter(c, "lowpass", 500)).connect(gain(c, 0.55)).connect(out);
      const hiss = noiseSource(c, whiteNoise);
      const hissGain = gain(c, 0.13);
      hiss.connect(filter(c, "highpass", 2200)).connect(filter(c, "lowpass", 9000)).connect(hissGain).connect(out);
      const body = noiseSource(c, pinkNoise);
      body.connect(filter(c, "bandpass", 1400, 0.6)).connect(gain(c, 0.35)).connect(out);
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.13;
      lfo.connect(gain(c, 0.05)).connect(hissGain.gain);
      return [bed, hiss, body, lfo];
    }
    case "binaural": {
      // 200 Hz en un oído y 214 Hz en el otro: el cerebro percibe un pulso de 14 Hz (rango beta).
      const merger = c.createChannelMerger(2);
      const left = c.createOscillator();
      const right = c.createOscillator();
      left.frequency.value = 200;
      right.frequency.value = 214;
      left.connect(gain(c, 0.16)).connect(merger, 0, 0);
      right.connect(gain(c, 0.16)).connect(merger, 0, 1);
      merger.connect(out);
      const bed = noiseSource(c, pinkNoise);
      bed.connect(gain(c, 0.22)).connect(out);
      return [left, right, bed];
    }
  }
}

function stopSources(list: (AudioScheduledSourceNode | null)[], at: number) {
  for (const s of list) {
    try {
      s?.stop(at);
    } catch {
      // ya estaba detenida
    }
  }
}

/** Empieza (o cambia) el sonido. Debe llamarse desde un toque del usuario la primera vez. */
export async function playFocus(kind: FocusKind, vol: number): Promise<boolean> {
  const c = audioContext();
  if (!c) return false;
  wireOnce();
  volume = vol;
  await c.resume().catch(() => {});
  const now = c.currentTime;
  // Si ya sonaba otro, se apaga en medio segundo mientras entra el nuevo.
  if (master) {
    const old = master;
    old.gain.cancelScheduledValues(now);
    old.gain.setValueAtTime(old.gain.value, now);
    old.gain.linearRampToValueAtTime(0, now + 0.5);
    stopSources(sources, now + 0.55);
    setTimeout(() => old.disconnect(), 700);
  }
  const m = c.createGain();
  m.gain.value = 0;
  m.connect(c.destination);
  master = m;
  sources = build(c, kind, m);
  for (const s of sources) s?.start();
  setState({ playing: true, kind });
  duck = duckLevel(speechActivity());
  m.gain.setTargetAtTime(volumeToGain(volume) * duck, now, 0.5);
  return true;
}

export function stopFocus() {
  if (!ctx || !master) {
    setState(OFF);
    return;
  }
  const c = ctx;
  const old = master;
  const oldSources = sources;
  const now = c.currentTime;
  old.gain.cancelScheduledValues(now);
  old.gain.setValueAtTime(old.gain.value, now);
  old.gain.linearRampToValueAtTime(0, now + 0.4);
  stopSources(oldSources, now + 0.45);
  master = null;
  sources = [];
  setState(OFF);
  setTimeout(() => {
    old.disconnect();
    // Sin sonido no hace falta tener el audio despierto (ahorra batería).
    if (!state.playing) void c.suspend().catch(() => {});
  }, 600);
}

export function setFocusVolume(vol: number) {
  volume = vol;
  applyGain(0.08);
}
