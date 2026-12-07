import "server-only";
import type { z } from "zod";
import { claudeErrorMessage, claudeStructured } from "./claude";
import { geminiErrorMessage, geminiStructured } from "./gemini";
import { AiUnavailableError, type StructuredRequest } from "./types";

export { AiUnavailableError } from "./types";

export type AiProvider = "gemini" | "anthropic";

/**
 * Proveedor de IA: AI_PROVIDER si está definido; si no, Gemini cuando hay GEMINI_API_KEY (gratis),
 * y si no, Claude (ANTHROPIC_API_KEY, de pago).
 */
export function aiProvider(env: Record<string, string | undefined> = process.env): AiProvider {
  if (env.AI_PROVIDER === "gemini" || env.AI_PROVIDER === "anthropic") return env.AI_PROVIDER;
  if (env.GEMINI_API_KEY) return "gemini";
  return "anthropic";
}

export function isMockAi(): boolean {
  return process.env.AI_MOCK === "1";
}

/** Pide a la IA una respuesta estructurada, validada con el esquema zod. Solo en el servidor. */
export function generateStructured<S extends z.ZodType>(opts: StructuredRequest<S>): Promise<z.infer<S>> {
  return aiProvider() === "gemini" ? geminiStructured(opts) : claudeStructured(opts);
}

/** Mensaje en español para mostrar al usuario según el error. */
export function aiErrorMessage(error: unknown): string {
  if (error instanceof AiUnavailableError) return error.message;
  return geminiErrorMessage(error) ?? claudeErrorMessage(error) ?? "Algo salió mal al hablar con la IA. Inténtalo de nuevo.";
}
