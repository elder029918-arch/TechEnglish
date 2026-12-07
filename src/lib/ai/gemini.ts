import "server-only";
import { ApiError, GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { AiUnavailableError, type StructuredRequest } from "./types";

/** Modelo de Gemini (nivel gratuito). Si Google lo retira (404), se elige otro automáticamente. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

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

/** Modelos Flash disponibles, del mejor al peor: estable antes que preview, Flash antes que Lite, más nuevo primero. */
export function rankFlashModels(names: string[]): string[] {
  const flash = [...new Set(names.map((n) => n.replace(/^models\//, "")))].filter((n) => /flash/i.test(n) && !EXCLUDE.test(n));
  const rank = (n: string) => (/preview/i.test(n) ? 2 : 0) + (/lite/i.test(n) ? 1 : 0);
  return flash.sort((a, b) => rank(a) - rank(b) || versionOf(b) - versionOf(a) || a.length - b.length);
}

export function chooseFlashModel(names: string[]): string | undefined {
  return rankFlashModels(names)[0];
}

/** Modelo que funcionó (se recuerda mientras el servidor siga vivo). */
let workingModel: string | undefined;
let catalog: { at: number; models: string[] } | undefined;

/** Lista de modelos de la cuenta (se guarda 1 hora). */
export async function discoverModels(): Promise<string[]> {
  if (catalog && Date.now() - catalog.at < 3600_000) return catalog.models;
  const names: string[] = [];
  const pager = await getClient().models.list({ config: { pageSize: 100 } });
  for await (const m of pager) {
    if (m.name && (!m.supportedActions || m.supportedActions.includes("generateContent"))) names.push(m.name);
  }
  catalog = { at: Date.now(), models: rankFlashModels(names) };
  return catalog.models;
}

export async function discoverModel(): Promise<string | undefined> {
  return (await discoverModels())[0];
}

export function currentGeminiModel(): string {
  return workingModel ?? GEMINI_MODEL;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** ¿Vale la pena probar con otro modelo? 404 retirado, 429 sin cupo en ese modelo, 5xx saturado. */
const switchable = (e: unknown) => e instanceof ApiError && (e.status === 404 || e.status === 429 || e.status >= 500);

/**
 * Genera con el modelo actual. Si está saturado reintenta una vez; si sigue fallando
 * (o no existe, o se acabó su cupo) prueba con los siguientes modelos Flash disponibles.
 */
/** `fast`: hay otras IA de respaldo, así que se insiste menos con Gemini (menos espera). */
export async function geminiStructured<S extends z.ZodType>(opts: StructuredRequest<S>, { fast = false } = {}): Promise<z.infer<S>> {
  const first = currentGeminiModel();
  let lastError: unknown;
  try {
    return await generateWith(first, opts);
  } catch (error) {
    if (!switchable(error)) throw error;
    lastError = error;
    console.warn(`Gemini ${first}:`, (error as ApiError).status, (error as Error).message?.slice(0, 200));
    if ((error as ApiError).status >= 500 && !fast) {
      await sleep(700);
      try {
        return await generateWith(first, opts);
      } catch (again) {
        if (!switchable(again)) throw again;
        lastError = again;
      }
    }
  }
  // Se prueban los demás modelos Flash (los saturados fallan rápido), con un tope de tiempo.
  const deadline = Date.now() + (fast ? 6_000 : 20_000);
  const others = (await discoverModels().catch(() => [] as string[])).filter((m) => m !== first).slice(0, fast ? 2 : 6);
  for (const model of others) {
    if (Date.now() > deadline) break;
    try {
      const result = await generateWith(model, opts);
      workingModel = model;
      console.warn(`Gemini: se cambió a ${model}.`);
      return result;
    } catch (error) {
      if (!switchable(error)) throw error;
      lastError = error;
      console.warn(`Gemini ${model}:`, (error as ApiError).status, (error as Error).message?.slice(0, 200));
    }
  }
  throw lastError;
}

/** Diagnóstico: prueba un modelo concreto con una petición mínima. */
export async function probeModel(model: string): Promise<string> {
  const t = Date.now();
  try {
    await generateWith(model, { system: "Reply with ok=true.", user: "ok?", schema: z.object({ ok: z.boolean() }), maxTokens: 200 });
    return `ok (${Date.now() - t} ms)`;
  } catch (e) {
    const err = e as { status?: number; message?: string };
    const msg = (err.message ?? "").match(/"message":\s*"([^"]{0,140})/)?.[1] ?? (err.message ?? "").slice(0, 140);
    return `error ${err.status ?? "?"}: ${msg}`;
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
