import { z } from "zod";
import { speakingAnswerSchema } from "./speaking";

export const fullAnswersSchema = z.record(z.string().max(12), z.number().int().min(-1).max(3));
export const nextSchema = z.object({ seed: z.string().min(4).max(40), answers: fullAnswersSchema });
export const finishSchema = z.object({
  seed: z.string().min(4).max(40),
  answers: fullAnswersSchema,
  speaking: z.array(speakingAnswerSchema).max(4).default([]),
  writing: z.string().trim().max(3000).default(""),
  startedAt: z.number().int().positive(),
});
