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

const EXCLUDE = /(image|tts|audio|live|embed|thinking|exp|8b|vision|robotics|computer)/i;

/** Número de versión del nombre («gemini-2.5-flash» → 2.5) para elegir el más nuevo. */
function versionOf(name: string): number {
  const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : 0;
}

/**
 * Elige el mejor modelo Flash de los que ofrece la cuenta: estable antes que preview,
 * Flash antes que Flash-Lite y la versión más nueva primero.
 */
export function chooseFlashModel(names: string[]): string | undefined {
  const flash = names.map((n) => n.replace(/^models\//, "")).filter((n) => /flash/i.test(n) && !EXCLUDE.test(n));
  const rank = (n: string) => (/preview/i.test(n) ? 2 : 0) + (/lite/i.test(n) ? 1 : 0);
  return flash.sort((a, b) => rank(a) - rank(b) || versionOf(b) - versionOf(a) || a.length - b.length)[0];
}

/** Modelo que funcionó (se recuerda mientras el servidor siga vivo). */
let workingModel: string | undefined;

export async function discoverModel(): Promise<string | undefined> {
  const names: string[] = [];
  const pager = await getClient().models.list({ config: { pageSize: 100 } });
  for await (const m of pager) {
    if (m.name && (!m.supportedActions || m.supportedActions.includes("generateContent"))) names.push(m.name);
  }
  return chooseFlashModel(names);
}

export async function geminiStructured<S extends z.ZodType>(opts: StructuredRequest<S>): Promise<z.infer<S>> {
  const model = workingModel ?? GEMINI_MODEL;
  try {
    return await generateWith(model, opts);
  } catch (error) {
    // 404: Google retiró o renombró el modelo. Se busca uno disponible y se reintenta una vez.
    if (!(error instanceof ApiError) || error.status !== 404) throw error;
    const next = await discoverModel().catch(() => undefined);
    if (!next || next === model) throw error;
    console.warn(`Gemini: el modelo ${model} no existe; se usa ${next}.`);
    workingModel = next;
    return generateWith(next, opts);
  }
}

async function generateWith<S extends z.ZodType>(model: string, opts: StructuredRequest<S>): Promise<z.infer<S>> {
  const response = await getClient().models.generateContent({
    model,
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
  if (error.status === 404) return "El modelo de IA configurado ya no existe y no se encontró otro. Revisa GEMINI_MODEL en el servidor.";
  return `La IA falló (error ${error.status}). Inténtalo de nuevo.`;
}
