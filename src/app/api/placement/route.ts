import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { aiErrorMessage, generateStructured, isMockAi } from "@/lib/ai";
import { startUnitFromPlacement } from "@/lib/beginner/profile";
import { PLACEMENT_ITEMS } from "@/lib/placement/bank";
import { finalLevel, isBeginner, objectiveLevel, scoreByLevel, totalCorrect } from "@/lib/placement/scoring";
import { hasSpeech, mockSpeakingEval, profileLevel, SPEAKING_SYSTEM, speakingAnswerSchema, speakingEvalSchema, speakingUserMessage, type SpeakingEval } from "@/lib/assessment/speaking";
import { mockWritingEval, WRITING_SYSTEM, writingEvalSchema, writingUserMessage, type WritingEval } from "@/lib/placement/writing";

const bodySchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
  writing: z.string().trim().max(1500).default(""),
  speaking: z.array(speakingAnswerSchema).max(4).default([]),
  startedAt: z.number().int().positive(),
});

/** Corrige la evaluación inicial, guarda el resultado y fija el nivel del perfil. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Respuestas inválidas." }, { status: 400 });
  const { answers, writing, speaking, startedAt } = parsed.data;

  // Solo cuentan ids del banco.
  const valid = Object.fromEntries(Object.entries(answers).filter(([id]) => PLACEMENT_ITEMS.some((i) => i.id === id)));
  const scores = scoreByLevel(valid);
  const objective = objectiveLevel(scores);

  let writingEval: WritingEval | null = null;
  let speakingEval: SpeakingEval | null = null;
  const words = writing.split(/\s+/).filter(Boolean).length;
  try {
    // Escritura y parte hablada se evalúan a la vez.
    [writingEval, speakingEval] = await Promise.all([
      words >= 3
        ? isMockAi()
          ? mockWritingEval(writing)
          : generateStructured({ system: WRITING_SYSTEM, user: writingUserMessage(writing), schema: writingEvalSchema, effort: "medium" })
        : null,
      hasSpeech(speaking)
        ? isMockAi()
          ? mockSpeakingEval(speaking)
          : generateStructured({ system: SPEAKING_SYSTEM, user: speakingUserMessage(speaking), schema: speakingEvalSchema, effort: "medium" })
        : null,
    ]);
  } catch (error) {
    console.error("placement/writing-speaking", error);
    return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
  }

  const spoken = speakingEval ? profileLevel(speakingEval.level) : hasSpeech(speaking) ? null : speaking.length ? "A1" : null;
  const level = finalLevel(objective, writingEval?.level ?? null, spoken);
  // Antes de A1: empieza en A1 con el modo fácil; se apaga solo al subir de nivel en el examen.
  const beginner = isBeginner(scores, writingEval?.level ?? null, spoken);
  const now = new Date();
  const result = { scores, total: totalCorrect(scores), objective, writing: writingEval, speaking: speakingEval, level, beginner };

  await prisma.$transaction([
    prisma.exam.create({
      data: {
        userId: profile.id,
        kind: "PLACEMENT",
        startedAt: new Date(Math.min(startedAt, now.getTime())),
        finishedAt: now,
        scores: { ...result, answers: valid, writingText: writing, speakingAnswers: speaking },
        estimatedLevel: level,
      },
    }),
    prisma.profile.update({
      where: { id: profile.id },
      data: {
        level,
        placedAt: now,
        easyMode: beginner,
        // Quien respondió /bienvenida entra al camino principiante en la unidad que le toca.
        ...(profile.selfLevel ? { pathStartUnit: startUnitFromPlacement(level, beginner) } : {}),
      },
    }),
  ]);
  revalidatePath("/", "layout");
  return NextResponse.json(result);
}
