import { z } from "zod";

/** Una palabra o expresión de una tarjeta «Aprende». */
export const learnItemSchema = z.object({
  en: z.string().min(1),
  es: z.string().min(1),
  emoji: z.string().min(1),
});
export type LearnItem = z.infer<typeof learnItemSchema>;

export const learnCardSchema = z.object({
  title: z.string().min(1),
  items: z.array(learnItemSchema).min(1).max(8),
  explanationEs: z.string().min(1).optional(),
});
export type LearnCard = z.infer<typeof learnCardSchema>;

const base = { id: z.string().min(1), explainEs: z.string().min(1) };

export const exerciseSchema = z.discriminatedUnion("type", [
  /** Se oye y se lee una palabra en inglés → se elige entre 3–4 emojis. */
  z.object({ ...base, type: z.literal("pick_picture"), prompt: z.string().min(1), options: z.array(z.string().min(1)).min(3).max(4), answer: z.number().int().min(0) }),
  /** Frase en español → su inglés (promptLang "es"), o al revés (promptLang "en"). */
  z.object({ ...base, type: z.literal("pick_word"), prompt: z.string().min(1), promptLang: z.enum(["es", "en"]), options: z.array(z.string().min(1)).min(2).max(4), answer: z.number().int().min(0) }),
  /** Frase con un hueco («___»). `hintEs` es la frase en español, para que el hueco tenga una sola respuesta. */
  z.object({ ...base, type: z.literal("fill_blank"), sentence: z.string().min(1), hintEs: z.string().min(1).optional(), options: z.array(z.string().min(1)).min(2).max(4), answer: z.number().int().min(0) }),
  /** Se tocan fichas para armar la frase; `answers` son las frases aceptadas (mismas fichas, distinto orden). */
  z.object({ ...base, type: z.literal("order_words"), tiles: z.array(z.string().min(1)).min(2).max(10), answers: z.array(z.string().min(1)).min(1), translationEs: z.string().min(1) }),
  /** Cuatro parejas: inglés – español (o inglés – emoji). */
  z.object({ ...base, type: z.literal("match_pairs"), pairs: z.array(z.tuple([z.string().min(1), z.string().min(1)])).length(4) }),
  /** Se oye una palabra corta y se escribe. Solo desde la unidad 4. */
  z.object({ ...base, type: z.literal("listen_type"), audio: z.string().min(1), answer: z.string().min(1) }),
  /** Se oye y se repite con el micrófono. */
  z.object({ ...base, type: z.literal("speak"), text: z.string().min(1) }),
]);
export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseType = Exercise["type"];

export const lessonSchema = z.object({
  /** «u01-l1» … «u01-l7» y «u01-test». */
  id: z.string().regex(/^u\d{2}-(l[1-7]|test)$/),
  unit: z.number().int().min(1).max(10),
  /** 1–7 lecciones (la 7 es el repaso); 8 = prueba de la unidad. */
  index: z.number().int().min(1).max(8),
  title: z.string().min(1),
  isTest: z.boolean(),
  learn: z.array(learnCardSchema),
  exercises: z.array(exerciseSchema).min(1),
});
export type Lesson = z.infer<typeof lessonSchema>;

export const unitSchema = z.object({
  number: z.number().int().min(1).max(10),
  title: z.string().min(1),
  topicEs: z.string().min(1),
  level: z.enum(["Pre-A1", "A1", "A1+", "A2"]),
  lessons: z.array(lessonSchema).min(5).max(8),
});
export type Unit = z.infer<typeof unitSchema>;
