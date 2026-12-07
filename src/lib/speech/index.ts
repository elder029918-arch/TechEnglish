"use client";
/**
 * Voz: en la app Android usa el reconocimiento y la síntesis nativos (plugins de Capacitor);
 * en el navegador usa Web Speech API. Si no hay reconocimiento, la UI ofrece escribir.
 */
import { Capacitor } from "@capacitor/core";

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

/** Empieza a escuchar en inglés. `onPartial` recibe el texto parcial (si la plataforma lo da). */
export function listen(onPartial?: (text: string) => void): Listening {
  if (isNativeApp()) return listenNative(onPartial);
  const Ctor = webRecognitionCtor();
  if (!Ctor) {
    return { result: Promise.reject(new SpeechError("Tu navegador no reconoce voz. Usa Chrome o escribe tu respuesta.")), stop() {} };
  }
  const rec = new Ctor();
  rec.lang = LANG;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  let finalText = "";
  let interim = "";
  const result = new Promise<string>((resolve, reject) => {
    rec.onresult = (e) => {
      interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      onPartial?.((finalText + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      if (e.error === "no-speech") return resolve("");
      reject(new SpeechError(WEB_ERRORS[e.error] ?? `Error del reconocimiento de voz (${e.error}).`));
    };
    rec.onend = () => resolve((finalText || interim).trim());
  });
  rec.start();
  return { result, stop: () => rec.stop() };
}

function listenNative(onPartial?: (text: string) => void): Listening {
  let stopFn = () => {};
  const result = (async () => {
    const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
    const { available } = await SpeechRecognition.available();
    if (!available) throw new SpeechError("Este teléfono no tiene reconocimiento de voz. Instala o activa «Google» y vuelve a intentar.");
    const perm = await SpeechRecognition.requestPermissions();
    if (perm.speechRecognition !== "granted") {
      throw new SpeechError("No diste permiso para el micrófono. Actívalo en Ajustes > Apps > TechEnglish Coach.");
    }
    let latest = "";
    const handle = await SpeechRecognition.addListener("partialResults", (d) => {
      latest = d.matches?.[0] ?? latest;
      onPartial?.(latest);
    });
    stopFn = () => void SpeechRecognition.stop();
    try {
      const { matches } = await SpeechRecognition.start({ language: LANG, maxResults: 1, partialResults: false, popup: false });
      return (matches?.[0] ?? latest).trim();
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      if (/no match|didn't understand|No speech/i.test(msg)) return "";
      throw new SpeechError("No se pudo usar el micrófono. Inténtalo otra vez o escribe tu respuesta.");
    } finally {
      await handle.remove();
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

async function speakRaw(text: string, rate: number, lang: SpeechLang): Promise<void> {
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
