import { NextResponse } from "next/server";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { COMBO_BONUS, POINTS } from "@/lib/challenge/build";
import { prisma } from "@/lib/db";

const bodySchema = z
  .object({
    points: z.number().int().min(0).max(2000),
    correct: z.number().int().min(0).max(100),
    answered: z.number().int().min(0).max(100),
  })
  .refine((b) => b.correct <= b.answered && b.points <= b.correct * (POINTS + COMBO_BONUS), "Resultado inválido.");

/** Guarda el resultado del reto rápido y devuelve el récord. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Resultado inválido." }, { status: 400 });
  const { points, correct, answered } = parsed.data;
  const before = await prisma.attempt.aggregate({ where: { userId: profile.id, module: "CHALLENGE" }, _max: { score: true } });
  const best = before._max.score ?? 0;
  await prisma.attempt.create({
    data: { userId: profile.id, module: "CHALLENGE", prompt: "Reto rápido", response: `${correct}/${answered}`, correct: correct > 0, score: points, feedback: { correct, answered } },
  });
  return NextResponse.json({ best: Math.max(best, points), record: points > best && points > 0 });
}
