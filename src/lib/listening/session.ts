import { focusOrder, type Focus } from "@/lib/focus";
import { levelIndex, LEVELS, type Level } from "@/lib/levels";
import { SENTENCES, type ListeningSentence } from "./bank";

/** Sesiones cortas: 5 frases (4 de tu nivel + 1 de repaso). */
export const SESSION_SIZE = 5;
export const MODES = ["dictado", "completar"] as const;
export type ListeningMode = (typeof MODES)[number];

/** Banco de la sesión: primero lo generado con IA (lo pidió el usuario) y luego el banco fijo según su enfoque. */
export function sessionBank(focus: Focus, generated: ListeningSentence[] = []): ListeningSentence[] {
  return [...focusOrder(generated, focus), ...focusOrder(SENTENCES, focus)];
}

export interface SentenceHistory {
  /** Veces que la acertó sin subtítulos. */
  mastered: number;
  lastAt: number;
}

/**
 * Elige las frases de la sesión: la mayoría de su nivel y una del nivel anterior (repaso).
 * Primero las que nunca dominó, luego las que hace más tiempo no practica.
 */
export function pickSession(
  level: Level,
  history: Map<string, SentenceHistory>,
  size = SESSION_SIZE,
  bank: ListeningSentence[] = SENTENCES,
): ListeningSentence[] {
  const i = levelIndex(level);
  const below = i > 0 ? LEVELS[i - 1] : null;
  const rank = (x: ListeningSentence) => {
    const h = history.get(x.id);
    return h ? [h.mastered > 0 ? 1 : 0, h.lastAt] : [0, 0];
  };
  const sorted = (lvl: Level) =>
    bank
      .filter((x) => x.level === lvl)
      .map((x, idx) => ({ x, idx, r: rank(x) }))
      .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.idx - b.idx)
      .map((e) => e.x);
  const reviewCount = below ? Math.round(size / 4) : 0;
  const own = sorted(level).slice(0, size - reviewCount);
  const review = below ? sorted(below).slice(0, size - own.length) : [];
  // Intercala: empieza con una de repaso (más fácil) para calentar.
  return review.length ? [review[0], ...own.slice(0, Math.ceil(own.length / 2)), ...review.slice(1), ...own.slice(Math.ceil(own.length / 2))] : own;
}
