import { NextResponse } from "next/server";
import { aiProvider } from "@/lib/ai";
import { connection } from "next/server";
import { z } from "zod";
import { currentGeminiModel, discoverModels, GEMINI_MODEL, geminiStructured } from "@/lib/ai/gemini";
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
    geminiDisponibles = await discoverModels().then((m) => m.slice(0, 5)).catch((e: { status?: number }) => `error ${e?.status ?? "?"}`);
    // ?ia=1: una generación mínima para ver si la IA responde (y el error exacto si no).
    if (new URL(request.url).searchParams.get("ia") === "1") {
      const t = Date.now();
      try {
        await geminiStructured({ system: "Reply with ok=true.", user: "ok?", schema: z.object({ ok: z.boolean() }), maxTokens: 200 });
        iaPrueba = `ok con ${currentGeminiModel()} en ${Date.now() - t} ms`;
      } catch (e) {
        const err = e as { status?: number; message?: string };
        iaPrueba = `error ${err.status ?? "?"} tras ${Date.now() - t} ms: ${(err.message ?? "").replace(/AIza[\w-]+/g, "[clave]").slice(0, 300)}`;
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
    aiProvider: aiProvider(),
    geminiModelo: GEMINI_MODEL,
    geminiEnUso: process.env.GEMINI_API_KEY ? currentGeminiModel() : null,
    geminiDisponibles,
    ...(iaPrueba ? { iaPrueba } : {}),
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
  });
}
