import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { AiUnavailableError, type StructuredRequest } from "./types";

/** Modelo configurable por variable de entorno del servidor. */
export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

let client: Anthropic | undefined;

function getClient(): Anthropic {
  // La clave solo vive en el servidor (ANTHROPIC_API_KEY); nunca llega al navegador.
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new AiUnavailableError("Falta configurar ANTHROPIC_API_KEY en el servidor.");
  }
  client ??= new Anthropic({ timeout: 60_000, maxRetries: 2 });
  return client;
}

/**
 * Llama a Claude con salida estructurada validada por zod.
 * - effort "low": respuestas rápidas para una conversación en vivo.
 * - fallbacks "default": si el modelo rechaza la petición, el servidor reintenta con otro modelo.
 */
export async function claudeStructured<S extends z.ZodType>(opts: StructuredRequest<S>): Promise<z.infer<S>> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: opts.user }],
    output_config: { effort: opts.effort ?? "low", format: betaZodOutputFormat(opts.schema) },
  });
  if (response.stop_reason === "refusal") {
    throw new AiUnavailableError("La IA no pudo responder a esta frase. Intenta decirla de otra forma.");
  }
  if (response.stop_reason === "max_tokens" || response.parsed_output == null) {
    throw new AiUnavailableError("La IA devolvió una respuesta incompleta. Inténtalo otra vez.");
  }
  return response.parsed_output as z.infer<S>;
}

/** Mensaje en español para mostrar al usuario según el error de la API. */
export function claudeErrorMessage(error: unknown): string | null {
  if (error instanceof Anthropic.AuthenticationError) return "La clave de la IA no es válida. Revisa ANTHROPIC_API_KEY.";
  if (error instanceof Anthropic.RateLimitError) return "Demasiadas peticiones a la IA. Espera unos segundos e inténtalo de nuevo.";
  if (error instanceof Anthropic.APIConnectionError) return "No hay conexión con la IA. Revisa tu internet.";
  if (error instanceof Anthropic.APIError) return `La IA falló (error ${error.status}). Inténtalo de nuevo.`;
  return null;
}
