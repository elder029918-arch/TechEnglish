import { z } from "zod";
import { ERROR_CATEGORIES, type ErrorCategory } from "@/lib/conversation/feedback";
import { fallbackScold, patienceSeverity, praise, type Severity } from "./persona";

/** Corrección de un texto largo (escritura, respuesta de entrevista). Salida estructurada de la IA. */
export const textFeedbackSchema = z.object({
  corrected: z.string().describe("The student's text with the minimum corrections needed. Same meaning and structure."),
  errors: z.array(
    z.object({
      category: z.enum(ERROR_CATEGORIES),
      original: z.string().describe("The wrong fragment, exactly as the student wrote it."),
      correction: z.string().describe("The corrected fragment."),
      explanation: z.string().describe("Explicación breve EN ESPAÑOL de por qué está mal y cómo se dice."),
    }),
  ),
  content: z.string().describe("EN ESPAÑOL, 1-2 frases: ¿la respuesta cumple la tarea? Qué falta o sobra en el contenido."),
  task_completed: z.boolean().describe("true if the text answers what was asked (content), regardless of language errors."),
  model_answer: z.string().describe("A model answer in English at the student's target level, similar length."),
  tips: z.array(z.string()).describe("0-3 consejos concretos EN ESPAÑOL para sonar más profesional."),
  scold: z.string().describe("Mensaje del coach EN ESPAÑOL con el tono indicado. Vacío si no hay errores."),
});
export type TextFeedback = z.infer<typeof textFeedbackSchema>;
export type TextError = TextFeedback["errors"][number];

const MINOR: ReadonlySet<ErrorCategory> = new Set(["TONE", "FLUENCY"]);
const MAX_ERRORS = 10;

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
}

/**
 * ¿Se acepta el texto? Duro: cero errores. Firme: solo errores menores (tono/fluidez).
 * Suave: hasta un error no menor. Siempre debe cumplir la tarea y el mínimo de palabras.
 */
export function isTextAcceptable(errors: TextError[], severity: Severity, opts: { taskCompleted: boolean; words: number; minWords: number }): boolean {
  if (!opts.taskCompleted || opts.words < opts.minWords) return false;
  const major = errors.filter((e) => !MINOR.has(e.category)).length;
  if (severity === "DURO") return errors.length === 0;
  if (severity === "FIRME") return major === 0;
  return major <= 1;
}

const clean = (s: string) => s.replace(/[ \t]+/g, " ").trim();

/** Aplica las reglas de la app a la corrección del modelo. */
export function normalizeTextFeedback(
  raw: TextFeedback,
  severity: Severity,
  attemptNo: number,
  opts: { text: string; minWords: number },
): TextFeedback & { acceptable: boolean; words: number } {
  const seen = new Set<string>();
  const errors: TextError[] = [];
  for (const e of raw.errors) {
    const original = clean(e.original);
    const correction = clean(e.correction);
    if (!original && !correction) continue;
    if (original.toLowerCase() === correction.toLowerCase()) continue;
    const key = `${original.toLowerCase()}→${correction.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    errors.push({ category: e.category, original, correction, explanation: clean(e.explanation) });
    if (errors.length === MAX_ERRORS) break;
  }
  const words = wordCount(opts.text);
  // Tras varios intentos se exige menos: los detalles menores ya no bloquean.
  const acceptable = isTextAcceptable(errors, patienceSeverity(severity, attemptNo), { taskCompleted: raw.task_completed, words, minWords: opts.minWords });
  let scold: string;
  if (acceptable) scold = praise(attemptNo);
  else if (words < opts.minWords) scold = `Muy corto: escribiste ${words} palabras y se piden al menos ${opts.minWords}. Desarrolla tu respuesta.`;
  else if (errors.length === 0) scold = "No respondiste lo que se pedía. Lee la tarea otra vez y responde a eso.";
  else scold = clean(raw.scold) || fallbackScold(severity, errors.length, attemptNo);
  return {
    corrected: raw.corrected.trim(),
    errors,
    content: clean(raw.content),
    task_completed: raw.task_completed,
    model_answer: raw.model_answer.trim(),
    tips: raw.tips.map(clean).filter(Boolean).slice(0, 3),
    scold,
    acceptable,
    words,
  };
}
