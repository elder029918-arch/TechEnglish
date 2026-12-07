import { LEVELS, type Level } from "@/lib/levels";
import { FULL_ITEMS, type FullItem, type FullSkill } from "./fullBank";
import { ratedAt, ratedIndex, type RatedLevel } from "./speaking";

/**
 * Evaluación completa ADAPTATIVA (como los test de Cambridge o EF SET): empieza en A2 y sube o
 * baja según tus respuestas, hasta encontrar el nivel más alto que dominas y el siguiente que no.
 *
 * Cada nivel se mide con un bloque de 6 preguntas (2 gramática, 2 vocabulario, 1 lectura, 1 escucha):
 *  - 5 o 6 bien → dominado; 0–2 bien → no dominado;
 *  - 3 o 4 bien (dudoso) → 4 preguntas más del mismo nivel y se decide con 7 de 10.
 * Con 4 opciones, adivinar al azar casi nunca llega a esas cifras (≈ 4 %), y además hay «No lo sé».
 */
export const BLOCK = 6;
export const EXTENDED = 10;
const START: Level = "A2";

/** Respuestas: id → índice ORIGINAL elegido (0 = correcta en el banco) o -1 = «No lo sé». */
export type FullAnswers = Record<string, number>;
export type Decision = "untested" | "more" | "pass" | "fail";

function hash(seed: string): number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

function shuffle<T>(xs: readonly T[], seed: string): T[] {
  const out = [...xs];
  let h = hash(seed);
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Orden de las preguntas de un nivel para esta evaluación: bloque inicial (6) y ampliación (4). */
export function levelOrder(level: Level, seed: string): { block: FullItem[]; extra: FullItem[] } {
  const by = (skill: FullSkill) => shuffle(FULL_ITEMS.filter((i) => i.level === level && i.skill === skill), `${seed}:${level}:${skill}`);
  const g = by("grammar");
  const v = by("vocab");
  const r = by("reading");
  const l = by("listening");
  return { block: [g[0], v[0], r[0], g[1], v[1], l[0]], extra: [g[2], v[2], r[1], l[1]] };
}

export function isCorrect(answers: FullAnswers, id: string): boolean {
  return answers[id] === 0;
}

export function levelStats(level: Level, answers: FullAnswers): { asked: number; correct: number } {
  const items = FULL_ITEMS.filter((i) => i.level === level && i.id in answers);
  return { asked: items.length, correct: items.filter((i) => isCorrect(answers, i.id)).length };
}

export function decide(level: Level, answers: FullAnswers): Decision {
  const { asked, correct } = levelStats(level, answers);
  if (asked === 0) return "untested";
  if (asked < BLOCK) return "more";
  if (asked < EXTENDED) {
    if (correct >= 5) return "pass";
    if (correct <= 2) return "fail";
    return "more";
  }
  return correct >= 7 ? "pass" : "fail";
}

const idx = (l: Level) => LEVELS.indexOf(l);

/** El siguiente nivel que hay que medir, o null si ya se sabe el nivel. */
export function nextLevel(answers: FullAnswers): Level | null {
  let level = START;
  for (let guard = 0; guard < 20; guard++) {
    const d = decide(level, answers);
    if (d === "untested" || d === "more") return level;
    if (d === "pass") {
      if (idx(level) === LEVELS.length - 1) return null;
      const up = LEVELS[idx(level) + 1];
      if (decide(up, answers) === "fail") return null;
      level = up;
    } else {
      if (idx(level) === 0) return null;
      const down = LEVELS[idx(level) - 1];
      if (decide(down, answers) === "pass") return null;
      level = down;
    }
  }
  return null;
}

/** Preguntas que faltan por responder del nivel que toca (vacío = terminado). */
export function nextItems(answers: FullAnswers, seed: string): { level: Level | null; items: FullItem[] } {
  const level = nextLevel(answers);
  if (!level) return { level: null, items: [] };
  const { block, extra } = levelOrder(level, seed);
  const pending = block.filter((i) => !(i.id in answers));
  return { level, items: pending.length ? pending : extra.filter((i) => !(i.id in answers)) };
}

/** Nivel de comprensión (gramática, vocabulario, lectura y escucha): el más alto dominado. */
export function receptiveLevel(answers: FullAnswers): RatedLevel {
  const passed = LEVELS.filter((l) => decide(l, answers) === "pass");
  if (passed.length) return passed[passed.length - 1];
  // Ninguno dominado: si falló A1 está antes de A1; si solo se midió más arriba, el de abajo.
  if (decide("A1", answers) === "fail") return "PRE_A1";
  const failed = LEVELS.filter((l) => decide(l, answers) === "fail");
  return failed.length ? ratedAt(idx(failed[0]) - 1) : "A1";
}

/**
 * Nivel por habilidad de comprensión: el más alto de los niveles medidos donde acertó al menos
 * la mitad de esa habilidad (sin fallar uno más bajo). Los niveles por debajo de lo medido cuentan
 * como dominados.
 */
export function skillLevel(skill: FullSkill, answers: FullAnswers): RatedLevel {
  let best = -2;
  let lowestTested: number | null = null;
  for (const level of LEVELS) {
    const items = FULL_ITEMS.filter((i) => i.level === level && i.skill === skill && i.id in answers);
    if (!items.length) continue;
    lowestTested ??= idx(level);
    const ok = items.filter((i) => isCorrect(answers, i.id)).length / items.length >= 0.5;
    if (!ok) break;
    best = idx(level);
  }
  if (lowestTested === null) return "A1";
  if (best === -2) return ratedAt(lowestTested - 1);
  return ratedAt(best);
}

export const SKILL_NAMES: Record<FullSkill | "speaking" | "writing", string> = {
  grammar: "Gramática",
  vocab: "Vocabulario",
  reading: "Lectura",
  listening: "Escucha",
  speaking: "Expresión oral",
  writing: "Expresión escrita",
};

/**
 * Nivel general: la comprensión pesa el doble; la expresión oral y la escrita una parte cada una.
 * Si omitió hablar o escribir, esa parte cuenta como «antes de A1» (no se puede suponer que sabe).
 */
export function overallLevel(receptive: RatedLevel, speaking: RatedLevel, writing: RatedLevel): RatedLevel {
  const avg = (2 * ratedIndex(receptive) + ratedIndex(speaking) + ratedIndex(writing)) / 4;
  return ratedAt(avg);
}

/** Pregunta para el navegador: sin la respuesta y con las opciones barajadas. */
export interface FullPublicItem {
  id: string;
  level: Level;
  skill: FullSkill;
  passage?: string;
  audio?: string;
  prompt: string;
  options: { label: string; value: number }[];
}

export function publicItem(item: FullItem, seed: string): FullPublicItem {
  const order = shuffle(item.options.map((label, value) => ({ label, value })), `${seed}:${item.id}`);
  return { id: item.id, level: item.level, skill: item.skill, passage: item.passage, audio: item.audio, prompt: item.prompt, options: order };
}

/** Tarea de escritura según el nivel de comprensión medido. */
export function writingTaskFor(level: RatedLevel): { id: string; prompt: string; es: string; minWords: number } {
  const i = ratedIndex(level);
  if (i <= 1)
    return { id: "w-low", prompt: "Write a short message to a new friend. Tell them about your daily routine: what you do in the morning, at work or school, and in the evening.", es: "Escribe un mensaje corto a un amigo nuevo contando tu rutina diaria (mañana, trabajo o estudio y noche). De 3 a 6 frases.", minWords: 15 };
  if (i === 2)
    return { id: "w-mid", prompt: "Write an email to a friend recommending a place you have visited (a city, a restaurant or a park). Say what it is like and why they should go.", es: "Escribe un correo a un amigo recomendando un lugar que visitaste: cómo es y por qué debería ir. Unas 80–120 palabras.", minWords: 50 };
  return { id: "w-high", prompt: "Some people think social media does more harm than good. Do you agree? Give your opinion with reasons and examples.", es: "Algunos piensan que las redes sociales hacen más daño que bien. ¿Estás de acuerdo? Da tu opinión con razones y ejemplos. Unas 120–180 palabras.", minWords: 80 };
}
