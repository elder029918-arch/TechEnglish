import { z } from "zod";
import { RATED_LEVELS, type RatedLevel } from "./speaking";

/** Calificación de la escritura de la evaluación completa (con «antes de A1»). */
export const fullWritingEvalSchema = z.object({
  level: z.enum(RATED_LEVELS).describe("CEFR level shown by this text. PRE_A1 = almost nothing, isolated words or Spanish."),
  summary: z.string().describe("Resumen EN ESPAÑOL de 1-2 frases del nivel mostrado."),
  strengths: z.array(z.string()).describe("1-3 fortalezas, EN ESPAÑOL."),
  improvements: z.array(z.string()).describe("1-3 cosas concretas a mejorar, EN ESPAÑOL, con ejemplo en inglés."),
});
export type FullWritingEval = z.infer<typeof fullWritingEvalSchema>;

export const FULL_WRITING_SYSTEM = `You are an experienced CEFR writing examiner for a GENERAL English test taken by a Spanish speaker.
Rate the text on PRE_A1, A1, A2, B1, B2 or C1 using task completion, grammar accuracy and range, vocabulary range, coherence and organisation.
- PRE_A1: almost nothing, isolated words, or not in English.
- A1: very basic phrases about themselves; many errors.
- A2: simple sentences linked with and/but/because; frequent errors; limited vocabulary.
- B1: connected text on familiar topics, can describe and give reasons; errors don't block meaning.
- B2: clear, detailed, well-organised; good range; few errors.
- C1: precise, natural and flexible; wide range; rare errors.
Be strict and realistic: a short text cannot show more than A2 even if it has no errors. A text much shorter than requested loses at least one level.
Write summary, strengths and improvements in SPANISH; quote English examples where useful.`;

export function fullWritingMessage(task: string, minWords: number, text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `Task (minimum about ${minWords} words): ${task}\n\nCandidate's answer (${words} words):\n"""${text}"""`;
}

/** Evaluación falsa para pruebas (AI_MOCK=1): por número de palabras. */
export function mockFullWriting(text: string): FullWritingEval {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const level: RatedLevel = words < 3 ? "PRE_A1" : words < 10 ? "A1" : words < 25 ? "A2" : words < 60 ? "B1" : "B2";
  return { level, summary: `Evaluación de prueba: escribes a nivel ${level}.`, strengths: ["Respondiste la tarea."], improvements: ["Usa más conectores."] };
}
