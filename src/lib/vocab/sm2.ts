/**
 * Algoritmo SM-2 (SuperMemo 2).
 * quality: 0–5. Menos de 3 = fallo (la tarjeta vuelve a empezar).
 */
export interface Sm2State {
  easiness: number;
  interval: number; // días
  repetitions: number;
  lapses: number;
}

export interface Sm2Result extends Sm2State {
  dueAt: Date;
}

export const MIN_EASINESS = 1.3;
const DAY_MS = 24 * 60 * 60 * 1000;

export function nextEasiness(easiness: number, quality: number): number {
  const q = clampQuality(quality);
  const ef = easiness + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  return Math.max(MIN_EASINESS, Math.round(ef * 100) / 100);
}

function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return 0;
  return Math.min(5, Math.max(0, Math.round(q)));
}

export function review(state: Sm2State, quality: number, now: Date = new Date()): Sm2Result {
  const q = clampQuality(quality);
  const easiness = nextEasiness(state.easiness, q);
  let { repetitions, interval, lapses } = state;
  if (q < 3) {
    repetitions = 0;
    interval = 1;
    lapses += 1;
  } else {
    repetitions += 1;
    interval = repetitions === 1 ? 1 : repetitions === 2 ? 6 : Math.round(interval * easiness);
  }
  return { easiness, interval, repetitions, lapses, dueAt: new Date(now.getTime() + interval * DAY_MS) };
}

/** Texto corto para los botones: «1 día», «6 días», «3 meses». */
export function formatInterval(days: number): string {
  if (days < 1) return "hoy";
  if (days === 1) return "1 día";
  if (days < 30) return `${days} días`;
  const months = Math.round(days / 30);
  if (months < 12) return months === 1 ? "1 mes" : `${months} meses`;
  const years = Math.round((days / 365) * 10) / 10;
  return years === 1 ? "1 año" : `${years} años`;
}
