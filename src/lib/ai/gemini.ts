import "server-only";
import { ApiError, GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { AiUnavailableError, type StructuredRequest } from "./types";

/** Modelo de Gemini (nivel gratuito). El alias «latest» evita que quede obsoleto. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI {
  // La clave solo vive en el servidor (GEMINI_API_KEY); nunca llega al navegador.
  if (!process.env.GEMINI_API_KEY) throw new AiUnavailableError("Falta configurar GEMINI_API_KEY en el servidor.");
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

/** JSON Schema para Gemini a partir del esquema zod (sin la clave $schema). */
export function geminiSchema(schema: z.ZodType): Record<string, unknown> {
  const { $schema: _ignored, ...rest } = z.toJSONSchema(schema, { target: "draft-2020-12" }) as Record<string, unknown>;
  void _ignored;
  return rest;
}

export async function geminiStructured<S extends z.ZodType>(opts: StructuredRequest<S>): Promise<z.infer<S>> {
  const response = await getClient().models.generateContent({
    model: GEMINI_MODEL,
    contents: opts.user,
    config: {
      systemInstruction: opts.system,
      responseMimeType: "application/json",
      responseJsonSchema: geminiSchema(opts.schema),
      maxOutputTokens: opts.maxTokens ?? 8000,
    },
  });
  const text = response.text;
  if (!text) throw new AiUnavailableError("La IA no pudo responder a esta frase. Intenta decirla de otra forma.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new AiUnavailableError("La IA devolvió una respuesta incompleta. Inténtalo otra vez.");
  }
  const parsed = opts.schema.safeParse(data);
  if (!parsed.success) throw new AiUnavailableError("La IA devolvió una respuesta con un formato inesperado. Inténtalo otra vez.");
  return parsed.data;
}

export function geminiErrorMessage(error: unknown): string | null {
  if (!(error instanceof ApiError)) return null;
  if (error.status === 429) return "Se agotó por ahora el cupo gratuito de la IA. Espera un minuto (o hasta mañana si es el límite diario) e inténtalo de nuevo.";
  if (error.status === 400 && /api key/i.test(error.message)) return "La clave de la IA no es válida. Revisa GEMINI_API_KEY.";
  if (error.status === 401 || error.status === 403) return "La clave de la IA no es válida o no tiene permiso. Revisa GEMINI_API_KEY.";
  if (error.status >= 500) return "El servicio de IA está saturado. Inténtalo de nuevo en unos segundos.";
  return `La IA falló (error ${error.status}). Inténtalo de nuevo.`;
}
