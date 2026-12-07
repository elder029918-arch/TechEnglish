import { NextResponse } from "next/server";
import { aiProvider } from "@/lib/ai";
import { connection } from "next/server";
import { discoverModel, GEMINI_MODEL } from "@/lib/ai/gemini";
import { prisma } from "@/lib/db";

/** Diagnóstico público del despliegue. Nunca devuelve valores secretos, solo si existen y si responden. */
export async function GET() {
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
  let geminiDisponible: string | null = null;
  if (process.env.GEMINI_API_KEY) {
    geminiDisponible = (await discoverModel().catch((e: { status?: number }) => `error ${e?.status ?? "?"}`)) ?? "ninguno";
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
    geminiDisponible,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
  });
}
