import { z } from "zod";
import { LEVELS, type Level } from "@/lib/levels";

/** Nivel con «antes de A1» (solo se usa en la evaluación; el perfil empieza en A1). */
export const RATED_LEVELS = ["PRE_A1", ...LEVELS] as const;
export type RatedLevel = (typeof RATED_LEVELS)[number];

/** Índice numérico: antes de A1 = -1, A1 = 0 … C1 = 4. */
export function ratedIndex(l: RatedLevel): number {
  return l === "PRE_A1" ? -1 : LEVELS.indexOf(l);
}
export function ratedAt(i: number): RatedLevel {
  if (i < -0.5) return "PRE_A1";
  return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, Math.round(i)))];
}
/** Para guardar en el perfil: antes de A1 cuenta como A1. */
export function profileLevel(l: RatedLevel): Level {
  return l === "PRE_A1" ? "A1" : l;
}
export const RATED_LABEL: Record<RatedLevel, string> = {
  PRE_A1: "Principiante (antes de A1)",
  A1: "A1 · Principiante",
  A2: "A2 · Básico",
  B1: "B1 · Intermedio",
  B2: "B2 · Intermedio alto",
  C1: "C1 · Avanzado",
};

export interface SpeakingPrompt {
  id: string;
  /** Pregunta en inglés (se lee en voz alta). */
  question: string;
  /** Ayuda en español. */
  es: string;
}

/** Preguntas de la parte hablada, de más fácil a más difícil. */
export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  { id: "sp1", question: "Please introduce yourself. What's your name, where are you from and what do you do?", es: "Preséntate: tu nombre, de dónde eres y a qué te dedicas." },
  { id: "sp2", question: "What did you do last weekend? Tell me about it.", es: "¿Qué hiciste el fin de semana pasado? Cuéntalo." },
  { id: "sp3", question: "Some people prefer working from home and others prefer the office. What do you prefer, and why?", es: "Unos prefieren trabajar desde casa y otros en la oficina. ¿Qué prefieres tú y por qué?" },
];

export const speakingAnswerSchema = z.object({
  id: z.string().max(20),
  transcript: z.string().max(2000),
  seconds: z.number().min(0).max(600),
  mode: z.enum(["voice", "text"]),
});
export type SpeakingAnswer = z.infer<typeof speakingAnswerSchema>;

export const speakingEvalSchema = z.object({
  level: z.enum(RATED_LEVELS).describe("CEFR level of the spoken answers as a whole. PRE_A1 = almost nothing, isolated words or Spanish."),
  summary: z.string().describe("Resumen EN ESPAÑOL de 1-2 frases de cómo habla."),
  strengths: z.array(z.string()).describe("1-3 fortalezas, EN ESPAÑOL."),
  improvements: z.array(z.string()).describe("1-3 cosas concretas a mejorar, EN ESPAÑOL, con ejemplo en inglés."),
});
export type SpeakingEval = z.infer<typeof speakingEvalSchema>;

export const SPEAKING_SYSTEM = `You are an experienced CEFR speaking examiner. A Spanish speaker answered short spoken questions in a GENERAL English placement test. You receive speech-recognition transcripts (no punctuation information, possible recognition mistakes) plus the speaking time.
Rate their SPOKEN production on PRE_A1, A1, A2, B1, B2 or C1, looking at: how much they manage to say, range of grammar and vocabulary, accuracy, coherence (connecting ideas) and fluency (words per minute and length).
- PRE_A1: no answer, a few isolated words, or mostly Spanish.
- A1: very short memorised phrases about themselves ("My name is…", "I am from…"), many basic errors.
- A2: simple sentences about familiar topics and past events, connected with and/but/because; frequent errors.
- B1: connected speech on familiar topics, can give reasons and opinions; errors do not block meaning.
- B2: develops ideas with detail and good range, few errors, natural flow.
- C1: fluent, precise and flexible, wide range, rare errors.
Be strict and realistic: a short or memorised answer cannot be rated above A2. Ignore punctuation and capitalization; do not penalise speech-recognition artefacts that are clearly not the speaker's mistake. If an answer was typed instead of spoken, rate it the same way but be a bit stricter on fluency claims.
Write summary, strengths and improvements in SPANISH; quote English examples where useful.`;

export function speakingUserMessage(answers: SpeakingAnswer[]): string {
  return answers
    .map((a) => {
      const q = SPEAKING_PROMPTS.find((p) => p.id === a.id)?.question ?? a.id;
      const words = a.transcript.trim().split(/\s+/).filter(Boolean).length;
      const wpm = a.seconds > 3 ? Math.round((words / a.seconds) * 60) : null;
      return `Question: ${q}\nAnswer (${a.mode === "voice" ? "spoken" : "typed"}, ${words} words${wpm ? `, ~${wpm} words per minute` : ""}):\n"""${a.transcript.trim() || "(no answer)"}"""`;
    })
    .join("\n\n");
}

/** Evaluación falsa y determinista para pruebas (AI_MOCK=1): por número de palabras. */
export function mockSpeakingEval(answers: SpeakingAnswer[]): SpeakingEval {
  const words = answers.reduce((n, a) => n + a.transcript.trim().split(/\s+/).filter(Boolean).length, 0);
  const level: RatedLevel = words < 4 ? "PRE_A1" : words < 15 ? "A1" : words < 35 ? "A2" : words < 70 ? "B1" : "B2";
  return { level, summary: `Evaluación de prueba: hablas a nivel ${level}.`, strengths: ["Respondiste las preguntas."], improvements: ["Usa conectores como «because» y «then»."] };
}

/** ¿Respondió algo de verdad? Sin respuestas no se evalúa la parte hablada. */
export function hasSpeech(answers: SpeakingAnswer[]): boolean {
  return answers.some((a) => a.transcript.trim().split(/\s+/).filter(Boolean).length >= 2);
}
