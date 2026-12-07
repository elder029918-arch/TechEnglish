import { z } from "zod";
import { LEVELS, type Level } from "@/lib/levels";

export const WRITING_TASK = {
  customerMessage: "Hi, my laptop won't turn on and I have a presentation in one hour. Can you help me?",
  instructions: "Respóndele en inglés como agente de soporte (de 3 a 6 frases): saluda, haz preguntas para entender el problema y propón pasos.",
};

export const writingEvalSchema = z.object({
  level: z.enum(LEVELS).describe("CEFR level shown by this text."),
  summary: z.string().describe("Resumen EN ESPAÑOL de 1-2 frases del nivel mostrado."),
  strengths: z.array(z.string()).describe("1-3 fortalezas, EN ESPAÑOL."),
  improvements: z.array(z.string()).describe("1-3 cosas concretas a mejorar, EN ESPAÑOL, con ejemplo en inglés."),
});
export type WritingEval = z.infer<typeof writingEvalSchema>;

export const WRITING_SYSTEM = `You are an experienced CEFR examiner. You assess short written answers from Spanish-speaking IT support agents for a placement test.
Rate the text on the CEFR scale A1, A2, B1, B2 or C1 using grammar accuracy and range, vocabulary (including IT support vocabulary), coherence and task completion.
- A1: isolated words or very basic phrases, many errors that block meaning.
- A2: simple sentences about the task, frequent basic errors, limited vocabulary.
- B1: handles the task with connected sentences; errors present but meaning is clear.
- B2: clear, well-organised, appropriate professional tone; few errors, good range.
- C1: precise, natural and flexible; errors are rare.
Judge only what is written. If the text is not in English or is almost empty, rate A1.
Write summary, strengths and improvements in SPANISH; quote English examples where useful.`;

export function writingUserMessage(text: string): string {
  return `Task given to the candidate: reply to this customer message as an IT support agent (3-6 sentences): "${WRITING_TASK.customerMessage}"

Candidate's answer:
"""${text}"""`;
}

/** Evaluación falsa y determinista para pruebas e2e (AI_MOCK=1): por número de palabras. */
export function mockWritingEval(text: string): WritingEval {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const level: Level = words < 8 ? "A1" : words < 20 ? "A2" : words < 40 ? "B1" : "B2";
  return { level, summary: `Evaluación de prueba: nivel ${level}.`, strengths: ["Respondiste la tarea."], improvements: ["Usa más conectores (first, then, after that)."] };
}
