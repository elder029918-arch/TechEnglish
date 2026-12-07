import { NextResponse } from "next/server";
import { aiErrorMessage, generateStructured, providerChain } from "@/lib/ai";
import { cloudflareProvider, groqProvider, probeCompat } from "@/lib/ai/openaiCompat";
import { connection } from "next/server";
import { z } from "zod";
import { currentGeminiModel, discoverModels, GEMINI_MODEL, probeModel } from "@/lib/ai/gemini";
import { prisma } from "@/lib/db";

/** Diagnóstico público del despliegue. Nunca devuelve valores secretos, solo si existen y si responden. */
export async function GET(request: Request) {
  await connection();
  const dbUrl = process.env.DATABASE_URL ?? "";
  let url: URL | null = null;
  try {
    url = dbUrl ? new URL(dbUrl) : null;
  } catch {
    url = null;
  }
  let database = "ok";
  try {
    await prisma.$queryRaw`select 1`;
  } catch (error) {
    const e = error as { code?: string; name?: string; message?: string };
    // Solo el tipo/código del error y una pista corta sin datos de conexión.
    database = `${e.name ?? "Error"} ${e.code ?? ""} ${(e.message ?? "").replace(/postgres(ql)?:\/\/\S+/g, "[url]").slice(0, 160)}`.trim();
  }
  // Qué modelo de Gemini está configurado y cuál hay disponible (no gasta cupo de generación).
  let geminiDisponibles: string[] | string | null = null;
  let iaPrueba: string | undefined;
  if (process.env.GEMINI_API_KEY) {
    geminiDisponibles = await discoverModels().then((m) => m.slice(0, 8)).catch((e: { status?: number }) => `error ${e?.status ?? "?"}`);
    // ?ia=1: una generación mínima para ver si la IA responde (y el error exacto si no).
    const ia = new URL(request.url).searchParams.get("ia");
    // ?ia=todos: prueba cada modelo por separado.
    if (ia === "todos") {
      const models = [GEMINI_MODEL, ...(Array.isArray(geminiDisponibles) ? geminiDisponibles : [])];
      const results = await Promise.all([...new Set(models)].map(async (m) => `${m}: ${await probeModel(m)}`));
      const g = groqProvider();
      const c = cloudflareProvider();
      if (g) results.push(`groq: ${await probeCompat(g)}`);
      if (c) results.push(`cloudflare: ${await probeCompat(c)}`);
      iaPrueba = results.join(" | ");
    }
    if (ia === "1") {
      const t = Date.now();
      try {
        await generateStructured({ system: "Reply with ok=true.", user: "ok?", schema: z.object({ ok: z.boolean() }), maxTokens: 200 });
        iaPrueba = `ok en ${Date.now() - t} ms`;
      } catch (e) {
        iaPrueba = `error tras ${Date.now() - t} ms: ${aiErrorMessage(e)}`;
      }
    }
  }
  return NextResponse.json({
    databaseUrl: {
      definida: Boolean(dbUrl),
      formatoValido: Boolean(url),
      host: url?.hostname.endsWith("pooler.supabase.com") ? "pooler.supabase.com" : url ? "otro" : null,
      puerto: url?.port || null,
      usuarioConRef: url ? url.username.includes(".") : null,
      contrasenaConMarcador: dbUrl.includes("[YOUR-PASSWORD]"),
    },
    database,
    anthropicKey: Boolean(process.env.ANTHROPIC_API_KEY),
    geminiKey: Boolean(process.env.GEMINI_API_KEY),
    aiProvider: providerChain()[0],
    cadenaIA: providerChain(),
    groqKey: Boolean(process.env.GROQ_API_KEY),
    cloudflareAI: Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN),
    geminiModelo: GEMINI_MODEL,
    geminiEnUso: process.env.GEMINI_API_KEY ? currentGeminiModel() : null,
    geminiDisponibles,
    ...(iaPrueba ? { iaPrueba } : {}),
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
  });
}
