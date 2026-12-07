import { NextResponse } from "next/server";
import { z } from "zod";
import { aiErrorMessage } from "@/lib/ai";
import { apiProfile } from "@/lib/auth/apiUser";
import { SCENARIOS } from "@/lib/conversation/scenarios";
import { prisma } from "@/lib/db";
import { createGenerated, GenerationError } from "@/lib/generated/store";
import { GEN_KINDS, type GenKind } from "@/lib/generated/schemas";
import { READING_TEXTS } from "@/lib/reading/texts";
import { WRITING_TASKS } from "@/lib/writing/tasks";

const bodySchema = z.object({ kind: z.enum(GEN_KINDS) });

/** Generaciones por día y usuario: suficiente para estudiar, sin gastar la cuota gratuita de la IA. */
const DAILY_LIMIT = 30;

const FIXED_TITLES: Record<GenKind, () => string[]> = {
  LISTENING: () => [],
  READING: () => READING_TEXTS.map((t) => t.title),
  WRITING: () => WRITING_TASKS.map((t) => t.message.slice(0, 80)),
  SCENARIO: () => SCENARIOS.map((s) => s.summary),
};

export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });

  const today = await prisma.generatedContent.count({ where: { userId: profile.id, createdAt: { gte: new Date(Date.now() - 24 * 3600 * 1000) } } });
  if (today >= DAILY_LIMIT) {
    return NextResponse.json({ error: `Ya generaste ${DAILY_LIMIT} ejercicios hoy. Practica con lo que tienes y mañana generas más.` }, { status: 429 });
  }

  try {
    const id = await createGenerated(profile, parsed.data.kind, FIXED_TITLES[parsed.data.kind]());
    return NextResponse.json({ id });
  } catch (error) {
    console.error("generate", error);
    const message = error instanceof GenerationError ? error.message : aiErrorMessage(error);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
