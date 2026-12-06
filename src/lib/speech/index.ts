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

/** Lee un texto en inglés. `rate` 0.7–1.2. Devuelve cuando termina (o enseguida si no hay voz). */
export async function speak(text: string, rate = 1): Promise<void> {
  if (!text) return;
  if (isNativeApp()) {
    const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
    await TextToSpeech.stop().catch(() => {});
    await TextToSpeech.speak({ text, lang: LANG, rate, pitch: 1, volume: 1 }).catch(() => {});
    return;
  }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANG;
  u.rate = rate;
  const voice = synth.getVoices().find((v) => v.lang === LANG) ?? synth.getVoices().find((v) => v.lang.startsWith("en"));
  if (voice) u.voice = voice;
  await new Promise<void>((resolve) => {
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
  });
}

export async function stopSpeaking(): Promise<void> {
  if (isNativeApp()) {
    const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
    await TextToSpeech.stop().catch(() => {});
  } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
