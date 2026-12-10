"use client";
/**
 * Voz: en la app Android usa el reconocimiento y la síntesis nativos (plugins de Capacitor);
 * en el navegador usa Web Speech API. Si no hay reconocimiento, la UI ofrece escribir.
 */
import { Capacitor } from "@capacitor/core";
import { trackSpeech } from "./activity";

const LANG = "en-US";

type WebRecognitionCtor = new () => WebRecognition;
interface WebRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function webRecognitionCtor(): WebRecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: WebRecognitionCtor; webkitSpeechRecognition?: WebRecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

/** ¿Se puede reconocer voz aquí? (en Android se confirma al pedir permiso). */
export function canRecognize(): boolean {
  return isNativeApp() || webRecognitionCtor() !== undefined;
}

export class SpeechError extends Error {}

const WEB_ERRORS: Record<string, string> = {
  "not-allowed": "No diste permiso para usar el micrófono. Actívalo en el navegador o escribe tu respuesta.",
  "service-not-allowed": "El navegador no permite el reconocimiento de voz aquí. Escribe tu respuesta.",
  "no-speech": "No te escuché. Toca el micrófono y habla en inglés.",
  "audio-capture": "No se encontró un micrófono.",
  network: "El reconocimiento de voz necesita internet.",
};

export interface Listening {
  /** Texto reconocido (cadena vacía si no se entendió nada). */
  result: Promise<string>;
  /** Termina de escuchar y entrega lo reconocido hasta ahora. */
  stop(): void;
}

/**
 * Pausas naturales: el reconocedor corta tras ~1 s de silencio, así que se vuelve a
 * encender solo y se van juntando los trozos. Se termina al tocar «detener», tras
 * SILENCE_MS sin hablar (una vez que ya dijiste algo) o tras MAX_LISTEN_MS.
 */
export const SILENCE_MS = 4000;
/** Sin haber dicho nada todavía, se espera más antes de rendirse. */
export const FIRST_WORD_MS = 10_000;
export const MAX_LISTEN_MS = 120_000;

/** Une los trozos reconocidos sin repetir espacios. */
export function joinChunks(parts: string[]): string {
  return parts.map((p) => p.trim()).filter(Boolean).join(" ");
}

/** Empieza a escuchar en inglés. `onPartial` recibe el texto parcial (si la plataforma lo da). */
export function listen(onPartial?: (text: string) => void): Listening {
  const l = listenRaw(onPartial);
  return { result: trackSpeech("listen", l.result), stop: l.stop };
}

function listenRaw(onPartial?: (text: string) => void): Listening {
  if (isNativeApp()) return listenNative(onPartial);
  const Ctor = webRecognitionCtor();
  if (!Ctor) {
    return { result: Promise.reject(new SpeechError("Tu navegador no reconoce voz. Usa Chrome o escribe tu respuesta.")), stop() {} };
  }
  const chunks: string[] = [];
  const began = Date.now();
  let lastVoice = Date.now();
  let heard = false;
  let stopped = false;
  let rec: WebRecognition | null = null;
  let finish: (text: string) => void = () => {};
  const timer = setInterval(() => {
    const quiet = Date.now() - lastVoice;
    if (Date.now() - began > MAX_LISTEN_MS || quiet > (heard ? SILENCE_MS : FIRST_WORD_MS)) stop();
  }, 300);
  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    if (rec) rec.stop();
    else finish(joinChunks(chunks));
  }
  const result = new Promise<string>((resolve, reject) => {
    finish = (text) => {
      clearInterval(timer);
      resolve(text);
    };
    const session = () => {
      const r = new Ctor();
      rec = r;
      r.lang = LANG;
      r.interimResults = true;
      r.continuous = true;
      r.maxAlternatives = 1;
      let finalText = "";
      let interim = "";
      r.onresult = (e) => {
        interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const x = e.results[i];
          if (x.isFinal) finalText += x[0].transcript;
          else interim += x[0].transcript;
        }
        lastVoice = Date.now();
        if ((finalText + interim).trim()) heard = true;
        onPartial?.(joinChunks([...chunks, finalText + interim]));
      };
      r.onerror = (e) => {
        if (e.error === "aborted" || e.error === "no-speech") return;
        stopped = true;
        clearInterval(timer);
        reject(new SpeechError(WEB_ERRORS[e.error] ?? `Error del reconocimiento de voz (${e.error}).`));
      };
      r.onend = () => {
        const piece = (finalText || interim).trim();
        if (piece) chunks.push(piece);
        rec = null;
        if (stopped) return finish(joinChunks(chunks));
        // El navegador cortó por una pausa: se sigue escuchando.
        try {
          session();
        } catch {
          finish(joinChunks(chunks));
        }
      };
      r.start();
    };
    session();
  });
  return { result, stop };
}

function listenNative(onPartial?: (text: string) => void): Listening {
  let stopped = false;
  let stopFn = () => {};
  const result = (async () => {
    const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
    const { available } = await SpeechRecognition.available();
    if (!available) throw new SpeechError("Este teléfono no tiene reconocimiento de voz. Instala o activa «Google» y vuelve a intentar.");
    const perm = await SpeechRecognition.requestPermissions();
    if (perm.speechRecognition !== "granted") {
      throw new SpeechError("No diste permiso para el micrófono. Actívalo en Ajustes > Apps > TechEnglish Coach.");
    }
    const chunks: string[] = [];
    const began = Date.now();
    let lastVoice = Date.now();
    const timer = setInterval(() => {
      const quiet = Date.now() - lastVoice;
      if (Date.now() - began > MAX_LISTEN_MS || quiet > (chunks.length ? SILENCE_MS : FIRST_WORD_MS)) stopFn();
    }, 300);
    stopFn = () => {
      if (stopped) return;
      stopped = true;
      void SpeechRecognition.stop().catch(() => {});
    };
    try {
      // Android corta al primer silencio: se vuelve a encender hasta que termines.
      while (!stopped) {
        try {
          const { matches } = await SpeechRecognition.start({ language: LANG, maxResults: 1, partialResults: false, popup: false });
          const piece = (matches?.[0] ?? "").trim();
          if (piece) {
            chunks.push(piece);
            lastVoice = Date.now();
            onPartial?.(joinChunks(chunks));
          }
        } catch (e) {
          const msg = String((e as Error)?.message ?? e);
          if (stopped) break;
          if (!/no match|didn't understand|No speech|timeout|busy|^\d+$/i.test(msg)) {
            if (chunks.length) break;
            throw new SpeechError("No se pudo usar el micrófono. Inténtalo otra vez o escribe tu respuesta.");
          }
          // Reconocedor ocupado al reiniciar: pequeña espera antes de volver a intentar.
          if (/busy/i.test(msg)) await new Promise((r) => setTimeout(r, 300));
        }
      }
      return joinChunks(chunks);
    } finally {
      clearInterval(timer);
    }
  })();
  return { result, stop: () => stopFn() };
}

export type SpeechLang = "en" | "es";
/** Inglés de EE. UU. para la práctica; español latino para el coach. */
const TTS_LANG: Record<SpeechLang, string> = { en: "en-US", es: "es-US" };
const ES_PREFERENCE = ["es-US", "es-MX", "es-419", "es-CO", "es-ES"];

function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  if (lang === "en") return voices.find((v) => v.lang === "en-US") ?? voices.find((v) => v.lang.startsWith("en"));
  for (const code of ES_PREFERENCE) {
    const v = voices.find((x) => x.lang.replace("_", "-") === code);
    if (v) return v;
  }
  return voices.find((v) => v.lang.startsWith("es"));
}

/** Quita emojis y símbolos que la voz leería mal. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/[*_#`«»"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

let generation = 0;

/** Lee un texto. `rate` 0.7–1.2. Devuelve cuando termina (o enseguida si no hay voz). */
export async function speak(text: string, rate = 1, lang: SpeechLang = "en"): Promise<void> {
  await stopSpeaking();
  await speakOne(text, rate, lang);
}

/**
 * Velocidad real que se pide al motor de voz. Muchos motores (sobre todo el de Android)
 * casi no cambian con 0.7, así que «despacio» se exagera para que se note de verdad.
 */
export function engineRate(rate: number): number {
  if (rate >= 0.85) return rate;
  return Math.max(0.4, Math.round(rate * 0.75 * 100) / 100);
}

/** Despacio: la frase se dice en grupos cortos de palabras con una pausa entre ellos. */
export function slowChunks(text: string): string[] {
  const words = text.split(" ").filter(Boolean);
  if (words.length <= 2) return [text];
  const out: string[] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    // Corta en 2 palabras o donde hay puntuación.
    if (cur.length >= 2 || /[,.;:!?]$/.test(w)) {
      out.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function speakOne(raw: string, rate: number, lang: SpeechLang): Promise<void> {
  const text = cleanForSpeech(raw);
  if (!text) return;
  if (rate < 0.85 && lang === "en") {
    const mine = generation;
    const chunks = slowChunks(text);
    for (let i = 0; i < chunks.length; i++) {
      if (mine !== generation) return;
      await speakRaw(chunks[i], engineRate(rate), lang);
      if (i < chunks.length - 1) await pause(250);
    }
    return;
  }
  await speakRaw(text, rate, lang);
}

function speakRaw(text: string, rate: number, lang: SpeechLang): Promise<void> {
  return trackSpeech("speak", speakEngine(text, rate, lang));
}

async function speakEngine(text: string, rate: number, lang: SpeechLang): Promise<void> {
  if (isNativeApp()) {
    const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
    await TextToSpeech.speak({ text, lang: TTS_LANG[lang], rate, pitch: 1, volume: 1 }).catch(() => {});
    return;
  }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = TTS_LANG[lang];
  u.rate = rate;
  const voice = pickVoice(lang);
  if (voice) u.voice = voice;
  await new Promise<void>((resolve) => {
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
  });
}

export interface SpeechPart {
  text: string;
  lang: SpeechLang;
  rate?: number;
}

/** Lee varias partes seguidas (p. ej. regaño en español y luego la frase en inglés). Se corta con `stopSpeaking`. */
export async function speakSequence(parts: SpeechPart[]): Promise<void> {
  await stopSpeaking();
  const mine = ++generation;
  for (const p of parts) {
    if (mine !== generation) return;
    await speakOne(p.text, p.rate ?? 1, p.lang);
  }
}

export async function stopSpeaking(): Promise<void> {
  generation++;
  if (isNativeApp()) {
    const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
    await TextToSpeech.stop().catch(() => {});
  } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
