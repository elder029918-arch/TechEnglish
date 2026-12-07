import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { aiErrorMessage, generateStructured, isMockAi } from "@/lib/ai";
import { PLACEMENT_ITEMS } from "@/lib/placement/bank";
import { finalLevel, isBeginner, objectiveLevel, scoreByLevel, totalCorrect } from "@/lib/placement/scoring";
import { mockWritingEval, WRITING_SYSTEM, writingEvalSchema, writingUserMessage, type WritingEval } from "@/lib/placement/writing";

const bodySchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
  writing: z.string().trim().max(1500).default(""),
  startedAt: z.number().int().positive(),
});

/** Corrige la evaluación inicial, guarda el resultado y fija el nivel del perfil. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Respuestas inválidas." }, { status: 400 });
  const { answers, writing, startedAt } = parsed.data;

  // Solo cuentan ids del banco.
  const valid = Object.fromEntries(Object.entries(answers).filter(([id]) => PLACEMENT_ITEMS.some((i) => i.id === id)));
  const scores = scoreByLevel(valid);
  const objective = objectiveLevel(scores);

  let writingEval: WritingEval | null = null;
  const words = writing.split(/\s+/).filter(Boolean).length;
  if (words >= 3) {
    try {
      writingEval = isMockAi()
        ? mockWritingEval(writing)
        : await generateStructured({ system: WRITING_SYSTEM, user: writingUserMessage(writing), schema: writingEvalSchema, effort: "medium" });
    } catch (error) {
      console.error("placement/writing", error);
      return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
    }
  }

  const level = finalLevel(objective, writingEval?.level ?? null);
  // Antes de A1: empieza en A1 con el modo fácil; se apaga solo al subir de nivel en el examen.
  const beginner = isBeginner(scores, writingEval?.level ?? null);
  const now = new Date();
  const result = { scores, total: totalCorrect(scores), objective, writing: writingEval, level, beginner };

  await prisma.$transaction([
    prisma.exam.create({
      data: {
        userId: profile.id,
        kind: "PLACEMENT",
        startedAt: new Date(Math.min(startedAt, now.getTime())),
        finishedAt: now,
        scores: { ...result, answers: valid, writingText: writing },
        estimatedLevel: level,
      },
    }),
    prisma.profile.update({ where: { id: profile.id }, data: { level, placedAt: now, easyMode: beginner } }),
  ]);
  revalidatePath("/", "layout");
  return NextResponse.json(result);
}
