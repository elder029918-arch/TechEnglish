import { allLessons, lessonById } from "./curriculum";
import type { Lesson } from "./curriculum/types";
import { PASS_PCT, starsFor } from "./player";

/** Lo que el usuario ya hizo: clave = id de la lección. */
export type Done = Record<string, { stars: number; bestPct: number }>;

const isDone = (lesson: Lesson, done: Done): boolean => {
  const p = done[lesson.id];
  if (!p) return false;
  return lesson.isTest ? p.bestPct >= PASS_PCT : true;
};

/**
 * ¿Está abierta la lección?
 * - Las unidades anteriores a la unidad de inicio están abiertas para repasar.
 * - La lección 1 de la unidad de inicio está abierta (sin unidad de inicio, la unidad 1).
 * - Cada lección se abre al hacer la anterior; la prueba, con todas las lecciones de la unidad.
 * - Una unidad con la prueba aprobada queda abierta entera (así las lecciones nuevas no se quedan cerradas).
 * - La unidad siguiente se abre al aprobar la prueba de la anterior (≥ 70 %).
 */
export function isUnlocked(lessonId: string, done: Done, startUnit: number | null): boolean {
  const lesson = lessonById(lessonId);
  if (!lesson) return false;
  const start = startUnit ?? 1;
  if (lesson.unit < start) return true;
  const inUnit = allLessons().filter((l) => l.unit === lesson.unit);
  // Una unidad con la prueba aprobada queda abierta entera: así las lecciones nuevas (l5–l7) se pueden hacer.
  const unitTest = inUnit.find((l) => l.isTest);
  if (unitTest && isDone(unitTest, done)) return true;
  if (lesson.index === 1) {
    if (lesson.unit === start) return true;
    const prevTest = lessonById(`u${String(lesson.unit - 1).padStart(2, "0")}-test`);
    return prevTest ? isDone(prevTest, done) : false;
  }
  return inUnit.filter((l) => l.index < lesson.index).every((l) => isDone(l, done));
}

/** La primera lección abierta y no hecha, desde la unidad de inicio. `null` si ya terminó todo. */
export function nextLessonId(done: Done, startUnit: number | null): string | null {
  const start = startUnit ?? 1;
  const next = allLessons().find((l) => l.unit >= start && !isDone(l, done) && isUnlocked(l.id, done, startUnit));
  return next?.id ?? null;
}

/** Repetir no baja nada: se queda con las mejores estrellas y el mejor porcentaje. */
export function mergeProgress(prev: { stars: number; bestPct: number } | undefined, now: { stars: number; pct: number }): { stars: number; bestPct: number } {
  return { stars: Math.max(prev?.stars ?? 0, now.stars), bestPct: Math.max(prev?.bestPct ?? 0, now.pct) };
}

export function totalStars(done: Done): number {
  return Object.values(done).reduce((t, p) => t + p.stars, 0);
}

/** Cuántas lecciones y pruebas están hechas (las pruebas, solo si están aprobadas). */
export function doneCount(done: Done): number {
  return allLessons().filter((l) => isDone(l, done)).length;
}

/** La unidad que se abre al aprobar esta prueba por primera vez; `null` si no aplica. */
export function unitUnlockedBy(lessonId: string, prev: { stars: number; bestPct: number } | undefined, pct: number): number | null {
  const lesson = lessonById(lessonId);
  if (!lesson?.isTest || pct < PASS_PCT || (prev && prev.bestPct >= PASS_PCT)) return null;
  return lesson.unit < 10 ? lesson.unit + 1 : null;
}

export interface Result {
  exerciseId: string;
  correct: boolean;
  attemptNo: number;
}

export type Summary = { ok: true; stars: 1 | 2 | 3; pct: number; passed: boolean | null; mistakes: number } | { ok: false; error: string };

/** El servidor recalcula estrellas, porcentaje y aprobado a partir de los resultados (no confía en el cliente). */
export function summarize(lesson: Lesson, results: Result[]): Summary {
  const ids = new Set(lesson.exercises.map((e) => e.id));
  if (results.some((r) => !ids.has(r.exerciseId))) return { ok: false, error: "Hay ejercicios que no son de esta lección." };
  const firstTry = new Map<string, boolean>();
  const solved = new Set<string>();
  for (const r of results) {
    if (r.attemptNo === 1 && !firstTry.has(r.exerciseId)) firstTry.set(r.exerciseId, r.correct);
    if (r.correct) solved.add(r.exerciseId);
  }
  // Los ejercicios `speak` son opcionales: sin reconocimiento de voz no se hacen.
  const required = lesson.exercises.filter((e) => e.type !== "speak");
  if (required.some((e) => !firstTry.has(e.id))) return { ok: false, error: "Faltan ejercicios por hacer." };
  if (!lesson.isTest && required.some((e) => !solved.has(e.id))) return { ok: false, error: "Hay ejercicios sin acertar." };
  const mistakes = results.filter((r) => !r.correct).length;
  const right = [...firstTry.values()].filter(Boolean).length;
  const pct = Math.round((right / firstTry.size) * 100);
  return { ok: true, stars: starsFor(mistakes), pct, passed: lesson.isTest ? pct >= PASS_PCT : null, mistakes };
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Una frase de la lección que contenga el término (para el ejemplo de la tarjeta); si no hay, el propio término. */
export function exampleFor(lesson: Lesson, term: string): string {
  const re = new RegExp(`(?<![A-Za-z])${escapeRe(term)}(?![A-Za-z])`, "i");
  for (const ex of lesson.exercises) {
    const candidate = ex.type === "order_words" ? ex.answers[0] : ex.type === "speak" ? ex.text : ex.type === "pick_word" && ex.promptLang === "en" ? ex.prompt : null;
    if (candidate && re.test(candidate)) return candidate;
  }
  return term;
}
