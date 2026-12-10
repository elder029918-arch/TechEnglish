/**
 * Avisa cuándo el micrófono está escuchando o la app está hablando, para que el sonido de
 * concentración se aparte (se pausa al escuchar y baja al hablar).
 */
export interface SpeechActivity {
  listening: boolean;
  speaking: boolean;
}

type Kind = "listen" | "speak";

const counts: Record<Kind, number> = { listen: 0, speak: 0 };
const subscribers = new Set<(a: SpeechActivity) => void>();

export function speechActivity(): SpeechActivity {
  return { listening: counts.listen > 0, speaking: counts.speak > 0 };
}

export function onSpeechActivity(cb: (a: SpeechActivity) => void): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}

function emit() {
  const a = speechActivity();
  subscribers.forEach((cb) => cb(a));
}

/** Marca la actividad mientras dura la promesa. Devuelve la misma promesa (con su resultado o error). */
export function trackSpeech<T>(kind: Kind, p: Promise<T>): Promise<T> {
  counts[kind]++;
  emit();
  return p.finally(() => {
    counts[kind] = Math.max(0, counts[kind] - 1);
    emit();
  });
}
