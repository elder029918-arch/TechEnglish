import { inFocus, type Focus } from "@/lib/focus";
import { levelAt, levelIndex, type Level } from "@/lib/levels";
import { plainText, SENTENCES } from "@/lib/listening/bank";
import { PLACEMENT_ITEMS } from "@/lib/placement/bank";
import { READING_TEXTS, shuffledOptions } from "@/lib/reading/texts";
import { clozeExample, DECK } from "@/lib/vocab/deck";
import { WRITING_TASKS } from "@/lib/writing/tasks";

/** Duración del examen semanal. */
export const EXAM_MINUTES = 30;
/** Días entre exámenes. */
export const EXAM_EVERY_DAYS = 7;

export type Option = { label: string; value: string };

export interface ExamPaper {
  level: Level;
  /** Nivel de las preguntas «de tu nivel» y del «siguiente» (para subir). */
  lower: Level;
  upper: Level;
  grammar: { id: string; level: Level; prompt: string; options: Option[] }[];
  vocab: { id: string; level: Level; meaningEs: string; cloze: string; options: Option[] }[];
  listening: { id: string; level: Level; text: string }[];
  reading: { id: string; level: Level; kind: string; title: string; paragraphs: string[]; questions: { q: string; options: Option[] }[] };
  writing: { id: string; level: Level; kind: string; title: string; from: string; message: string; instruction: string; minWords: number };
}

function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Baraja determinista según la semilla. */
export function seeded<T>(items: readonly T[], seed: string): T[] {
  return items
    .map((x, i) => ({ x, k: hash(`${seed}:${i}`) }))
    .sort((a, b) => a.k - b.k)
    .map((e) => e.x);
}

/** Número de semana (para que el examen cambie cada semana pero sea estable al recargar). */
export function weekSeed(now: Date): string {
  return String(Math.floor(now.getTime() / (7 * 864e5)));
}

export function examLevels(level: Level): { lower: Level; upper: Level } {
  const i = levelIndex(level);
  return { lower: level, upper: levelAt(i + 1) };
}

/** Arma el examen (sin respuestas). Mitad de tu nivel y mitad del siguiente, para decidir si subes. */
export function buildExam(level: Level, seed: string, focus: Focus = "MIXED"): ExamPaper {
  const mine = <T extends { topic?: "it" | "general" }>(bank: readonly T[]) => bank.filter((x) => inFocus(x.topic, focus));
  const deck = mine(DECK);
  const { lower, upper } = examLevels(level);
  const half = <T extends { level: Level }>(bank: readonly T[], n: number, tag: string) => [
    ...seeded(bank.filter((x) => x.level === lower), `${seed}:${tag}:lo`).slice(0, Math.ceil(n / 2)),
    ...seeded(bank.filter((x) => x.level === upper && upper !== lower), `${seed}:${tag}:up`).slice(0, Math.floor(n / 2)),
  ];

  const grammarBank = PLACEMENT_ITEMS.filter((i) => i.kind === "grammar");
  const grammar = half(grammarBank, 8, "g").map((it) => ({
    id: it.id,
    level: it.level,
    prompt: it.prompt,
    options: seeded(it.options.map((label, i) => ({ label, value: String(i) })), `${seed}:${it.id}`),
  }));

  const vocab = half(deck, 6, "v").map((d) => {
    const distractors = seeded(deck.filter((x) => x.level === d.level && x.term !== d.term), `${seed}:${d.term}`).slice(0, 3);
    return {
      id: d.term,
      level: d.level,
      meaningEs: d.meaningEs,
      cloze: clozeExample(d.example, d.term),
      options: seeded([d, ...distractors].map((x) => ({ label: x.term, value: x.term })), `${seed}:o:${d.term}`),
    };
  });

  const listening = half(mine(SENTENCES), 4, "l").map((x) => ({ id: x.id, level: x.level, text: plainText(x.marked) }));

  const text = seeded(mine(READING_TEXTS).filter((t) => t.level === upper), `${seed}:r`)[0];
  const reading = {
    id: text.id,
    level: text.level,
    kind: text.kind,
    title: text.title,
    paragraphs: text.paragraphs,
    questions: text.questions.map((q, qi) => ({ q: q.q, options: shuffledOptions(text.id, qi, q.options).map((o) => ({ label: o.label, value: String(o.value) })) })),
  };

  const task = seeded(mine(WRITING_TASKS).filter((t) => t.level === lower), `${seed}:w`)[0];
  const writing = { id: task.id, level: task.level, kind: task.kind, title: task.title, from: task.from, message: task.message, instruction: task.instruction, minWords: task.minWords };

  return { level, lower, upper, grammar, vocab, listening, reading, writing };
}
