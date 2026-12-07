import "server-only";
import { z } from "zod";
import { AiUnavailableError, type StructuredRequest } from "./types";

/**
 * Proveedores gratuitos con API compatible con OpenAI (chat/completions):
 * Groq y Cloudflare Workers AI. Se usan como respaldo cuando Gemini está saturado o sin cupo.
 */
export type CompatName = "groq" | "cloudflare";

export interface CompatProvider {
  name: CompatName;
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Groq acepta «JSON mode»; en Cloudflare se pide el JSON solo con instrucciones. */
  jsonMode: boolean;
}

/** Error HTTP de un proveedor compatible (status 0 = sin conexión o tiempo agotado). */
export class CompatHttpError extends Error {
  constructor(
    readonly provider: CompatName,
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function groqProvider(env: Record<string, string | undefined> = process.env): CompatProvider | null {
  if (!env.GROQ_API_KEY) return null;
  return { name: "groq", baseUrl: "https://api.groq.com/openai/v1", apiKey: env.GROQ_API_KEY, model: env.GROQ_MODEL || "openai/gpt-oss-120b", jsonMode: true };
}

export function cloudflareProvider(env: Record<string, string | undefined> = process.env): CompatProvider | null {
  if (!env.CLOUDFLARE_ACCOUNT_ID || !env.CLOUDFLARE_API_TOKEN) return null;
  return {
    name: "cloudflare",
    baseUrl: `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CLOUDFLARE_ACCOUNT_ID)}/ai/v1`,
    apiKey: env.CLOUDFLARE_API_TOKEN,
    model: env.CLOUDFLARE_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    jsonMode: false,
  };
}

/** Saca el objeto JSON de la respuesta (quita ```json y texto alrededor). */
export function extractJson(text: string): unknown {
  const clean = text.replace(/```(?:json)?/gi, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start < 0 || end <= start) throw new AiUnavailableError("La IA devolvió una respuesta incompleta. Inténtalo otra vez.");
  return JSON.parse(clean.slice(start, end + 1));
}

function schemaInstruction(schema: z.ZodType): string {
  const { $schema: _ignored, ...json } = z.toJSONSchema(schema) as Record<string, unknown>;
  void _ignored;
  return `\n\nOUTPUT FORMAT: reply with ONLY one JSON object (no markdown, no text before or after) that follows this JSON Schema exactly, with every required field:\n${JSON.stringify(json)}`;
}

/** Modelos de Groq preferidos si el configurado ya no existe. */
const GROQ_PREFERENCE = [/gpt-oss-120b/, /llama-3\.3-70b/, /llama-4/, /qwen/, /gpt-oss-20b/, /llama/];

async function groqFallbackModel(p: CompatProvider): Promise<string | undefined> {
  const res = await fetch(`${p.baseUrl}/models`, { headers: { Authorization: `Bearer ${p.apiKey}` }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) return undefined;
  const ids = ((await res.json()) as { data?: { id: string }[] }).data?.map((m) => m.id).filter((id) => !/whisper|tts|guard|vision/i.test(id)) ?? [];
  for (const re of GROQ_PREFERENCE) {
    const hit = ids.find((id) => re.test(id));
    if (hit) return hit;
  }
  return ids[0];
}

async function call(p: CompatProvider, model: string, system: string, user: string, maxTokens: number): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${p.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${p.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: maxTokens,
        temperature: 0.3,
        ...(p.jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch (e) {
    throw new CompatHttpError(p.name, 0, `Sin respuesta de ${p.name}: ${(e as Error).message}`);
  }
  const body = await res.text();
  if (!res.ok) throw new CompatHttpError(p.name, res.status, body.slice(0, 300));
  const data = JSON.parse(body) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new AiUnavailableError("La IA no pudo responder. Inténtalo otra vez.");
  return content;
}

/** Diagnóstico: una petición mínima al proveedor. */
export async function probeCompat(p: CompatProvider): Promise<string> {
  const t = Date.now();
  try {
    await compatStructured(p, { system: "Reply with ok=true.", user: "ok?", schema: z.object({ ok: z.boolean() }), maxTokens: 100 });
    return `ok con ${(p.name === "groq" && groqModelOverride) || p.model} (${Date.now() - t} ms)`;
  } catch (e) {
    const err = e as { status?: number; message?: string };
    return `error ${err.status ?? "?"}: ${(err.message ?? "").replace(/(gsk|Bearer)[\w-]+/g, "[clave]").slice(0, 160)}`;
  }
}

/** Modelo de Groq que reemplazó al configurado (se recuerda mientras el servidor siga vivo). */
let groqModelOverride: string | undefined;

/** Respuesta estructurada (validada con zod) desde Groq o Cloudflare. */
export async function compatStructured<S extends z.ZodType>(p: CompatProvider, opts: StructuredRequest<S>): Promise<z.infer<S>> {
  const system = opts.system + schemaInstruction(opts.schema);
  // gpt-oss razona antes de responder: se deja margen de tokens.
  const maxTokens = Math.min((opts.maxTokens ?? 4000) + (p.name === "groq" ? 2000 : 0), p.name === "groq" ? 8192 : 4096);
  const model = (p.name === "groq" && groqModelOverride) || p.model;
  let text: string;
  try {
    text = await call(p, model, system, opts.user, maxTokens);
  } catch (error) {
    // Groq retira modelos a menudo: si el configurado no existe, se usa otro disponible.
    const gone = error instanceof CompatHttpError && (error.status === 404 || (error.status === 400 && /model|decommission/i.test(error.message)));
    if (!(p.name === "groq" && gone)) throw error;
    const other = await groqFallbackModel(p).catch(() => undefined);
    if (!other || other === model) throw error;
    groqModelOverride = other;
    text = await call(p, other, system, opts.user, maxTokens);
  }
  const parsed = opts.schema.safeParse(extractJson(text));
  if (!parsed.success) throw new AiUnavailableError("La IA devolvió una respuesta con un formato inesperado. Inténtalo otra vez.");
  return parsed.data;
}
