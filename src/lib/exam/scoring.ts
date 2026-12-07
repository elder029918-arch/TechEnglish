import { levelAt, levelIndex, type Level } from "@/lib/levels";
import { checkDictation } from "@/lib/listening/check";
import { PLACEMENT_ITEMS } from "@/lib/placement/bank";
import { readingTextById } from "@/lib/reading/texts";
import type { ExamPaper } from "./build";

export const SKILLS = ["grammar", "vocab", "listening", "reading", "writing"] as const;
export type Skill = (typeof SKILLS)[number];

export const SKILL_LABELS: Record<Skill, string> = {
  grammar: "Gramática",
  vocab: "Vocabulario",
  listening: "Escucha",
  reading: "Lectura",
  writing: "Escritura",
};

export interface ExamAnswers {
  grammar: Record<string, string>;
  vocab: Record<string, string>;
  listening: Record<string, string>;
  reading: Record<string, string>;
}

export interface ExamResult {
  skills: Record<Skill, number>;
  lowerPct: number;
  upperPct: number;
  overall: number;
  decision: "up" | "down" | "same";
  newLevel: Level;
  /** Habilidades más débiles: el plan diario les da más tiempo. */
  weak: Skill[];
}

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : 0);

/** Un dictado cuenta como acierto si tiene al menos 80 % de las palabras. */
export const DICTATION_PASS = 80;

/**
 * Califica el examen. Sube si domina las preguntas del nivel siguiente (≥ 70 %) y escribe bien (≥ 70);
 * baja si falla la mayoría de su propio nivel (< 40 %); si no, se queda.
 */
export function scoreExam(paper: ExamPaper, answers: ExamAnswers, writingScore: number): ExamResult {
  const tally: Record<"lower" | "upper", { c: number; t: number }> = { lower: { c: 0, t: 0 }, upper: { c: 0, t: 0 } };
  const bucket = (level: Level) => (level === paper.upper && paper.upper !== paper.lower ? tally.upper : tally.lower);
  const skillTally: Record<Exclude<Skill, "writing">, { c: number; t: number }> = {
    grammar: { c: 0, t: 0 },
    vocab: { c: 0, t: 0 },
    listening: { c: 0, t: 0 },
    reading: { c: 0, t: 0 },
  };
  const mark = (skill: Exclude<Skill, "writing">, level: Level, ok: boolean, weight = 1) => {
    skillTally[skill].t += weight;
    bucket(level).t += weight;
    if (ok) {
      skillTally[skill].c += weight;
      bucket(level).c += weight;
    }
  };

  for (const g of paper.grammar) {
    const item = PLACEMENT_ITEMS.find((i) => i.id === g.id);
    mark("grammar", g.level, item !== undefined && answers.grammar[g.id] === String(item.answer));
  }
  for (const v of paper.vocab) mark("vocab", v.level, answers.vocab[v.id] === v.id);
  for (const l of paper.listening) mark("listening", l.level, checkDictation(answers.listening[l.id] ?? "", l.text).score >= DICTATION_PASS);
  const text = readingTextById(paper.reading.id);
  paper.reading.questions.forEach((_, qi) => mark("reading", paper.reading.level, text !== undefined && answers.reading[String(qi)] === "0"));

  const skills = {
    grammar: pct(skillTally.grammar.c, skillTally.grammar.t),
    vocab: pct(skillTally.vocab.c, skillTally.vocab.t),
    listening: pct(skillTally.listening.c, skillTally.listening.t),
    reading: pct(skillTally.reading.c, skillTally.reading.t),
    writing: Math.max(0, Math.min(100, Math.round(writingScore))),
  };
  const lowerPct = pct(tally.lower.c, tally.lower.t);
  const upperPct = paper.upper === paper.lower ? lowerPct : pct(tally.upper.c, tally.upper.t);
  const i = levelIndex(paper.level);
  let decision: ExamResult["decision"] = "same";
  if (paper.upper !== paper.lower && upperPct >= 70 && skills.writing >= 70) decision = "up";
  else if (i > 0 && lowerPct < 40) decision = "down";
  const newLevel = decision === "up" ? levelAt(i + 1) : decision === "down" ? levelAt(i - 1) : paper.level;
  const overall = Math.round(SKILLS.reduce((a, s) => a + skills[s], 0) / SKILLS.length);
  const weak = [...SKILLS].sort((a, b) => skills[a] - skills[b]).slice(0, 2);
  return { skills, lowerPct, upperPct, overall, decision, newLevel, weak };
}

/** Tras el examen semanal: subir de nivel apaga el modo fácil; en A1 con menos del 40 % se enciende. */
export function easyModeAfterExam(level: Level, r: Pick<ExamResult, "decision" | "lowerPct">): { easyMode?: boolean } {
  if (r.decision === "up") return { easyMode: false };
  if (level === "A1" && r.lowerPct < 40) return { easyMode: true };
  return {};
}

/** Nota de escritura (0-100) a partir de la corrección: errores graves pesan más; tarea y extensión cuentan. */
export function writingScoreFrom(fb: { errors: { category: string }[]; task_completed: boolean; words: number }, minWords: number): number {
  const minor = fb.errors.filter((e) => e.category === "TONE" || e.category === "FLUENCY").length;
  const major = fb.errors.length - minor;
  let score = 100 - major * 12 - minor * 5;
  if (!fb.task_completed) score -= 30;
  if (fb.words < minWords) score -= Math.round(((minWords - fb.words) / minWords) * 40);
  return Math.max(0, Math.min(100, score));
}
