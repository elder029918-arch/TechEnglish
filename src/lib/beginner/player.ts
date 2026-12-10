import { scorePronunciation } from "@/lib/pronunciation/score";
import type { Exercise, Lesson } from "./curriculum/types";

/** Aprobar la prueba de una unidad: % de aciertos a la primera. */
export const PASS_PCT = 70;

export type Answer =
  | { kind: "choice"; index: number }
  | { kind: "text"; value: string }
  | { kind: "pairs"; matched: [string, string][] }
  | { kind: "spoken"; transcript: string }
  | { kind: "skip" };

/** Sin mayúsculas, sin puntuación y con los espacios normalizados («She's my sister!» → «she's my sister»). */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkAnswer(ex: Exercise, a: Answer): boolean {
  switch (ex.type) {
    case "pick_picture":
    case "pick_word":
    case "fill_blank":
      return a.kind === "choice" && a.index === ex.answer;
    case "order_words":
      return a.kind === "text" && ex.answers.some((x) => normalize(x) === normalize(a.value));
    case "listen_type":
      return a.kind === "text" && normalize(ex.answer) === normalize(a.value);
    case "match_pairs": {
      if (a.kind !== "pairs" || a.matched.length !== ex.pairs.length) return false;
      const key = (p: [string, string]) => `${p[0]}\u0000${p[1]}`;
      const right = new Set(ex.pairs.map(key));
      return a.matched.every((p) => right.has(key(p))) && new Set(a.matched.map(key)).size === ex.pairs.length;
    }
    case "speak":
      if (a.kind === "skip") return true;
      return a.kind === "spoken" && scorePronunciation(a.transcript, ex.text, "SUAVE").passed;
  }
}

/** Los ejercicios que se pueden hacer: sin reconocimiento de voz no hay ejercicios `speak`. */
export function playableExercises(lesson: Lesson, canSpeak: boolean): Exercise[] {
  return canSpeak ? lesson.exercises : lesson.exercises.filter((e) => e.type !== "speak");
}

export interface QueueState {
  /** Ids pendientes; el primero es el que se muestra. */
  queue: string[];
  mistakes: number;
  firstTry: Record<string, boolean>;
  attempts: Record<string, number>;
}

export function startQueue(exercises: Exercise[]): QueueState {
  return { queue: exercises.map((e) => e.id), mistakes: 0, firstTry: {}, attempts: {} };
}

/** Registra la respuesta al ejercicio `id`. En una lección, el que falla vuelve al final; en una prueba, no. */
export function advanceQueue(s: QueueState, id: string, correct: boolean, isTest: boolean): QueueState {
  const at = s.queue.indexOf(id);
  const queue = at === -1 ? [...s.queue] : [...s.queue.slice(0, at), ...s.queue.slice(at + 1)];
  if (!correct && !isTest) queue.push(id);
  return {
    queue,
    mistakes: s.mistakes + (correct ? 0 : 1),
    firstTry: id in s.firstTry ? s.firstTry : { ...s.firstTry, [id]: correct },
    attempts: { ...s.attempts, [id]: (s.attempts[id] ?? 0) + 1 },
  };
}

/** 3 estrellas con 0–1 errores, 2 con 2–3, 1 con más. */
export function starsFor(mistakes: number): 1 | 2 | 3 {
  return mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
}

/** % de ejercicios acertados a la primera, redondeado. */
export function testPct(s: QueueState): number {
  const all = Object.values(s.firstTry);
  if (!all.length) return 0;
  return Math.round((all.filter(Boolean).length / all.length) * 100);
}

/** «Ahora no puedo hablar»: quita el ejercicio de la cola sin error ni resultado. */
export function skipExercise(s: QueueState, id: string): QueueState {
  return { ...s, queue: s.queue.filter((x) => x !== id) };
}
