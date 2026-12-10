import type { Exercise, LearnCard, LearnItem, Lesson, Unit } from "./types";
import { PROPER } from "./words";

/** Ayudantes para escribir el currículo de forma compacta. Los ids y la posición de la respuesta correcta se asignan solos. */

type Draft = Exercise extends infer E ? (E extends unknown ? Omit<E, "id"> : never) : never;

export const item = (en: string, es: string, emoji: string): LearnItem => ({ en, es, emoji });
export const card = (title: string, items: LearnItem[], explanationEs?: string): LearnCard => (explanationEs ? { title, items, explanationEs } : { title, items });

const withNote = (text: string, note?: string) => (note ? `${text} ${note}` : text);

/** Se oye/lee una palabra en inglés → se elige el emoji. `es` es su significado. */
export const pic = (prompt: string, correct: string, wrongs: string[], es: string, note?: string): Draft => ({
  type: "pick_picture",
  prompt,
  options: [correct, ...wrongs],
  answer: 0,
  explainEs: withNote(`«${prompt}» significa «${es}».`, note),
});
/** Español → inglés. */
export const pw = (promptEs: string, correct: string, wrongs: string[], note?: string): Draft => ({
  type: "pick_word",
  prompt: promptEs,
  promptLang: "es",
  options: [correct, ...wrongs],
  answer: 0,
  explainEs: withNote(`«${correct}» significa «${promptEs}».`, note),
});
/** Inglés → español. */
export const pe = (promptEn: string, correctEs: string, wrongs: string[], note?: string): Draft => ({
  type: "pick_word",
  prompt: promptEn,
  promptLang: "en",
  options: [correctEs, ...wrongs],
  answer: 0,
  explainEs: withNote(`«${promptEn}» significa «${correctEs}».`, note),
});
export const fb = (sentence: string, correct: string, wrongs: string[], explainEs: string, hintEs?: string): Draft => ({
  type: "fill_blank",
  sentence,
  ...(hintEs ? { hintEs } : {}),
  options: [correct, ...wrongs],
  answer: 0,
  explainEs,
});
export const ow = (answers: string | string[], translationEs: string, note?: string): Draft => {
  const list = Array.isArray(answers) ? answers : [answers];
  return { type: "order_words", tiles: tilesFor(list), answers: list, translationEs, explainEs: withNote(`«${list[0]}» significa «${translationEs}».`, note) };
};
export const mp = (pairs: [string, string][], note?: string): Draft => ({
  type: "match_pairs",
  pairs,
  explainEs: withNote(`Las parejas son: ${pairs.map(([a, b]) => `${a} = ${b}`).join("; ")}.`, note),
});
export const lt = (word: string, es: string): Draft => ({ type: "listen_type", audio: word, answer: word, explainEs: `Se escribe «${word}» y significa «${es}».` });
export const sp = (text: string, note?: string): Draft => ({ type: "speak", text, explainEs: withNote(`Escucha y repite en voz alta: «${text}».`, note) });

const words = (s: string) => s.replace(/[^A-Za-z0-9' -]/g, " ").split(/\s+/).filter(Boolean);
const norm = (s: string) => words(s).join(" ").toLowerCase();

/** Fichas de una frase: sus palabras, sin puntuación, en un orden fijo que no es una respuesta válida. */
function tilesFor(answers: string[]): string[] {
  const first = words(answers[0]);
  const base = first.map((w, i) => (i === 0 && !PROPER.has(w.toLowerCase()) ? w.toLowerCase() : w));
  const accepted = new Set(answers.map(norm));
  let seed = [...answers[0]].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  for (let attempt = 0; attempt < 50; attempt++) {
    const arr = [...base];
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (!accepted.has(arr.join(" ").toLowerCase())) return arr;
  }
  return [...base].reverse();
}

/** Pone la respuesta correcta (siempre se escribe primera) en una posición que varía de forma fija. */
function place(ex: Draft, k: number, unit: number): Draft {
  if (ex.type !== "pick_picture" && ex.type !== "pick_word" && ex.type !== "fill_blank") return ex;
  const n = ex.options.length;
  const pos = (k * 5 + unit * 3 + 1) % n;
  const [right, ...rest] = ex.options;
  const options = [...rest.slice(0, pos), right, ...rest.slice(pos)];
  return { ...ex, options, answer: pos };
}

const nn = (n: number) => String(n).padStart(2, "0");

function build(unit: number, id: string, index: number, isTest: boolean, title: string, learn: LearnCard[], drafts: Draft[]): Lesson {
  const exercises = drafts.map((d, k) => ({ ...place(d, k, unit), id: `${id}-e${k + 1}` }) as Exercise);
  return { id, unit, index, title, isTest, learn, exercises };
}

/** `index` 1–6 = lección; 7 = repaso de la unidad (sin palabras nuevas). */
export function lesson(unit: number, index: number, title: string, learn: LearnCard[], drafts: Draft[]): Lesson {
  if (!Number.isInteger(index) || index < 1 || index > 7) throw new Error(`Índice de lección inválido: ${index}`);
  return build(unit, `u${nn(unit)}-l${index}`, index, false, title, learn, drafts);
}

/** La prueba de la unidad: va después de las 7 lecciones (índice 8) y no tiene tarjetas «Aprende». */
export function unitTest(unit: number, title: string, drafts: Draft[]): Lesson {
  return build(unit, `u${nn(unit)}-test`, 8, true, title, [], drafts);
}

export function unit(number: number, title: string, topicEs: string, level: Unit["level"], lessons: Lesson[]): Unit {
  return { number, title, topicEs, level, lessons };
}
