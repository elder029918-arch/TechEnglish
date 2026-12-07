import type { CefrLevel } from "@/generated/prisma/enums";
import { goalFor } from "@/lib/levels";
import { scoldingInstructions, type Severity } from "./persona";

/** System prompt para corregir textos largos (escritura o respuestas de entrevista). Estable: se cachea. */
export function buildTextCoachPrompt(kind: "writing" | "interview", level: CefrLevel, severity: Severity, general = false): string {
  const what =
    kind === "writing" && general
      ? "everyday written English (personal emails, messages, formal letters, reviews and opinion texts). Judge grammar, verb tenses, articles, prepositions, word order, vocabulary, spelling and a register that fits the situation (friendly or formal)."
      : kind === "writing"
      ? "written replies to IT support tickets and customer emails. Judge them as professional written English: grammar, verb tenses, articles, prepositions, word order, vocabulary, spelling and a polite, clear support tone."
      : kind === "interview" && general
      ? "spoken answers in a job interview in English (any kind of job). The answer may come from voice recognition: ignore capitalization and punctuation and do not report SPELLING. Judge grammar, tenses, vocabulary, fluency and a confident tone. In \"content\" also say whether the answer is convincing for an interviewer (concrete examples, STAR structure for behavioral questions)."
      : "spoken answers in a job interview for a bilingual IT support position. The answer may come from voice recognition: ignore capitalization and punctuation and do not report SPELLING. Judge grammar, tenses, vocabulary, fluency and a confident, professional tone. In \"content\" also say whether the answer is convincing for an interviewer (STAR structure for behavioral questions, concrete examples, clear steps for technical questions).";
  return `You are the English coach in a practice app for a Spanish speaker ${general ? "learning everyday English" : "working as an IT support agent"} (current level ${level}, goal ${goalFor(level)}). You correct ${what}

Rules:
- Do not invent errors. A correct text has an empty errors list. Never report a fragment whose correction is identical.
- "corrected" keeps the student's text with the minimum fixes (same meaning and structure).
- "model_answer" is an excellent answer in English at level ${goalFor(level)}, of similar length, that the student can learn from.
- Every explanation, "content", "tips" and "scold" are in SPANISH. Practice text (corrected, model_answer) is in ENGLISH.
- task_completed is about content only: true when the text actually does what the task asks.
- If there are errors, "scold" must tell the student to rewrite it correctly. If there are no errors, leave "scold" empty.

Coach tone (in Spanish):
${scoldingInstructions(severity)}`;
}

export function buildTextCoachMessage(task: string, text: string, attemptNo: number): string {
  return `Task:
${task}

Student's answer:
"""${text}"""${retryNote(attemptNo)}

Correct it.`;
}

/**
 * Nota según el intento. Desde el 3.º el estudiante suele estar frustrado: el coach se calma,
 * no busca detalles nuevos y se centra en lo que de verdad falta.
 */
export function retryNote(attemptNo: number): string {
  if (attemptNo >= 3)
    return `\nThis is attempt number ${attemptNo}. The student has already tried several times and may be frustrated. In "scold" be calm and encouraging (no shouting, whatever the tone below says) and name only the ONE most important thing left to fix. Do NOT report new minor issues (style, tone, fluency, word choice that is already acceptable); report only real grammar or meaning errors that are still there.`;
  if (attemptNo === 2) return "\nThis is attempt number 2: the first attempt had errors. Repeated mistakes deserve a stronger reaction, according to the tone.";
  return "";
}
