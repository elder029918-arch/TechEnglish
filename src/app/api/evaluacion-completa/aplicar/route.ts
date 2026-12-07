import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { localDayKey } from "@/lib/progress/streak";

/** Usa el nivel de la evaluación completa en el plan (antes de A1 = A1 con modo fácil). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = z.object({ examId: z.string().uuid() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  const exam = await prisma.exam.findFirst({ where: { id: parsed.data.examId, userId: profile.id, kind: "FULL" } });
  if (!exam?.estimatedLevel) return NextResponse.json({ error: "No se encontró esa evaluación." }, { status: 404 });
  const beginner = (exam.scores as { overall?: string } | null)?.overall === "PRE_A1";
  await prisma.$transaction([
    prisma.profile.update({ where: { id: profile.id }, data: { level: exam.estimatedLevel, placedAt: profile.placedAt ?? new Date(), easyMode: beginner } }),
    prisma.dailyPlan.deleteMany({ where: { userId: profile.id, dayKey: localDayKey(new Date(), profile.timeZone) } }),
  ]);
  revalidatePath("/", "layout");
  return NextResponse.json({ level: exam.estimatedLevel, easyMode: beginner });
}
