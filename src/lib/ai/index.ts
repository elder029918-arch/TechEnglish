import "server-only";
import type { z } from "zod";
import { claudeErrorMessage, claudeStructured } from "./claude";
import { geminiErrorMessage, geminiStructured } from "./gemini";
import { cloudflareProvider, CompatHttpError, compatStructured, groqProvider } from "./openaiCompat";
import { AiUnavailableError, type StructuredRequest } from "./types";

export { AiUnavailableError } from "./types";

export type AiProvider = "gemini" | "groq" | "cloudflare" | "anthropic";
type Env = Record<string, string | undefined>;

/** Groq primero: en las pruebas responde en menos de 1 s; Gemini tarda 6-15 s y a menudo está saturado. */
const FREE: AiProvider[] = ["groq", "gemini", "cloudflare"];

function hasKey(p: AiProvider, env: Env): boolean {
  switch (p) {
    case "gemini":
      return Boolean(env.GEMINI_API_KEY);
    case "groq":
      return Boolean(env.GROQ_API_KEY);
    case "cloudflare":
      return Boolean(env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_API_TOKEN);
    case "anthropic":
      return Boolean(env.ANTHROPIC_API_KEY);
  }
}

/**
 * Orden en que se prueban las IA. Las gratuitas (Groq → Gemini → Cloudflare) que tengan clave;
 * si una está saturada o sin cupo se pasa a la siguiente. Claude (de pago) solo entra si
 * AI_PROVIDER=anthropic o si no hay ninguna gratuita configurada.
 */
export function providerChain(env: Env = process.env): AiProvider[] {
  const forced = env.AI_PROVIDER as AiProvider | undefined;
  const free = FREE.filter((p) => hasKey(p, env));
  if (forced && (FREE.includes(forced) || forced === "anthropic")) return [forced, ...free.filter((p) => p !== forced)];
  return free.length ? free : ["anthropic"];
}

/** Proveedor principal (el primero de la cadena). */
export function aiProvider(env: Env = process.env): AiProvider {
  return providerChain(env)[0];
}

export function isMockAi(): boolean {
  return process.env.AI_MOCK === "1";
}

function runProvider<S extends z.ZodType>(p: AiProvider, opts: StructuredRequest<S>, hasBackup: boolean): Promise<z.infer<S>> {
  switch (p) {
    case "gemini":
      return geminiStructured(opts, { fast: hasBackup });
    case "groq":
      return compatStructured(groqProvider()!, opts);
    case "cloudflare":
      return compatStructured(cloudflareProvider()!, opts);
    case "anthropic":
      return claudeStructured(opts);
  }
}

/** Todas las IA fallaron: se guardan los errores para elegir el mejor mensaje. */
export class AllProvidersFailedError extends Error {
  constructor(readonly errors: { provider: AiProvider; error: unknown }[]) {
    super(errors.map((e) => `${e.provider}: ${(e.error as Error)?.message ?? e.error}`).join(" | "));
  }
}

/** Prueba cada proveedor en orden hasta que uno responda. Exportado para pruebas. */
export async function runChain<T>(chain: AiProvider[], run: (p: AiProvider) => Promise<T>): Promise<T> {
  const errors: { provider: AiProvider; error: unknown }[] = [];
  for (const p of chain) {
    try {
      return await run(p);
    } catch (error) {
      console.warn(`IA ${p} falló:`, (error as Error)?.message?.slice(0, 200));
      errors.push({ provider: p, error });
    }
  }
  if (errors.length === 1) throw errors[0].error;
  throw new AllProvidersFailedError(errors);
}

/** Pide a la IA una respuesta estructurada, validada con el esquema zod. Solo en el servidor. */
export function generateStructured<S extends z.ZodType>(opts: StructuredRequest<S>): Promise<z.infer<S>> {
  const chain = providerChain();
  return runChain(chain, (p) => runProvider(p, opts, chain.indexOf(p) < chain.length - 1));
}

function statusOf(error: unknown): number | undefined {
  if (error instanceof CompatHttpError) return error.status;
  const s = (error as { status?: unknown })?.status;
  return typeof s === "number" ? s : undefined;
}

function compatErrorMessage(error: unknown): string | null {
  if (!(error instanceof CompatHttpError)) return null;
  const name = error.provider === "groq" ? "Groq" : "Cloudflare";
  if (error.status === 429) return `Se agotó por ahora el cupo gratuito de ${name}. Espera un minuto e inténtalo de nuevo.`;
  if (error.status === 401 || error.status === 403) return `La clave de ${name} no es válida o no tiene permiso.`;
  if (error.status === 0 || error.status >= 500) return "El servicio de IA está saturado. Inténtalo de nuevo en unos segundos.";
  return `La IA falló (${name}, error ${error.status}). Inténtalo de nuevo.`;
}

/** Mensaje en español para mostrar al usuario según el error. */
export function aiErrorMessage(error: unknown): string {
  if (error instanceof AllProvidersFailedError) {
    const statuses = error.errors.map((e) => statusOf(e.error));
    if (statuses.every((s) => s === 429)) return "Se agotó por ahora el cupo gratuito de todas las IA. Espera un minuto (o hasta mañana si es el límite diario) e inténtalo de nuevo.";
    if (statuses.every((s) => s === 429 || (s !== undefined && (s >= 500 || s === 0)))) return "Las IA gratuitas están saturadas en este momento. Inténtalo de nuevo en un minuto.";
    // Si alguna falló por otra razón (clave, formato…), se muestra esa.
    const other = error.errors.find((e) => {
      const s = statusOf(e.error);
      return s === undefined || (s !== 429 && s < 500 && s !== 0);
    });
    return aiErrorMessage(other?.error ?? error.errors[0].error);
  }
  if (error instanceof AiUnavailableError) return error.message;
  return compatErrorMessage(error) ?? geminiErrorMessage(error) ?? claudeErrorMessage(error) ?? "Algo salió mal al hablar con la IA. Inténtalo de nuevo.";
}
