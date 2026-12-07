import { LEVELS, levelAt, levelIndex, type Level } from "@/lib/levels";
import { PLACEMENT_ITEMS, type PlacementItem } from "./bank";

/** Aciertos necesarios para dar por dominado un nivel. */
export const PASS_RATIO = 0.6;

export type LevelScore = { level: Level; correct: number; total: number };

/** Respuestas: id del ítem → índice ORIGINAL elegido (o ausente si no respondió). */
export type Answers = Record<string, number | undefined>;

export function scoreByLevel(answers: Answers, items: PlacementItem[] = PLACEMENT_ITEMS): LevelScore[] {
  return LEVELS.map((level) => {
    const its = items.filter((i) => i.level === level);
    return { level, total: its.length, correct: its.filter((i) => answers[i.id] === i.answer).length };
  });
}

/**
 * Nivel por la parte objetiva: el nivel más alto dominado de forma consecutiva desde A1.
 * Se tolera fallar un nivel si el siguiente se domina (respuestas al azar no bastan).
 * Si no domina ni A1, queda en A1 (el punto de partida).
 */
export function objectiveLevel(scores: LevelScore[]): Level {
  let reached = -1;
  let misses = 0;
  for (let i = 0; i < scores.length; i++) {
    const s = scores[i];
    const passed = s.total > 0 && s.correct / s.total >= PASS_RATIO;
    if (passed) {
      reached = i;
      misses = 0;
    } else if (++misses >= 2) {
      break;
    }
  }
  return levelAt(Math.max(0, reached));
}

/**
 * ¿Está antes de A1? No domina ni lo más básico (A1 con sus preguntas iniciales) en las
 * preguntas, y la escritura (si la hay) tampoco pasa de A1. Empieza en A1 con el modo fácil.
 */
export function isBeginner(scores: LevelScore[], writing: Level | null, speaking: Level | null = null): boolean {
  const a1 = scores.find((s) => s.level === "A1");
  const a2 = scores.find((s) => s.level === "A2");
  const passed = (s?: LevelScore) => Boolean(s && s.total > 0 && s.correct / s.total >= PASS_RATIO);
  if (passed(a1) || passed(a2)) return false;
  return (!writing || writing === "A1") && (!speaking || speaking === "A1");
}

/**
 * Nivel final: la parte objetiva pesa el doble; la escritura y la parte hablada (evaluadas
 * por la IA) suman una parte cada una. Sin ellas, solo la parte objetiva.
 */
export function finalLevel(objective: Level, writing: Level | null, speaking: Level | null = null): Level {
  const parts = [levelIndex(objective), levelIndex(objective), ...(writing ? [levelIndex(writing)] : []), ...(speaking ? [levelIndex(speaking)] : [])];
  return levelAt(parts.reduce((a, b) => a + b, 0) / parts.length);
}

export function totalCorrect(scores: LevelScore[]): { correct: number; total: number } {
  return scores.reduce((a, s) => ({ correct: a.correct + s.correct, total: a.total + s.total }), { correct: 0, total: 0 });
}
