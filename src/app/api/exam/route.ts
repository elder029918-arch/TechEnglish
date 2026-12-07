import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { aiErrorMessage } from "@/lib/ai";
import { apiProfile } from "@/lib/auth/apiUser";
import { evaluateText } from "@/lib/coach/evaluateText";
import { wordCount } from "@/lib/coach/textFeedback";
import { prisma } from "@/lib/db";
import { buildExam, EXAM_MINUTES, weekSeed } from "@/lib/exam/build";
import { easyModeAfterExam, scoreExam, writingScoreFrom } from "@/lib/exam/scoring";
import { localDayKey } from "@/lib/progress/streak";
import { taskForAi, writingTaskById } from "@/lib/writing/tasks";

const answerMap = z.record(z.string().max(40), z.string().max(400));
const bodySchema = z.object({
  seed: z.string().regex(/^\d+$/),
  startedAt: z.number().int().positive(),
  answers: z.object({ grammar: answerMap, vocab: answerMap, listening: answerMap, reading: answerMap }),
  writing: z.string().max(3000).default(""),
});

/** Corrige el examen semanal, ajusta el nivel y rehace el plan de hoy con los puntos débiles. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Respuestas inválidas." }, { status: 400 });
  const { seed, startedAt, answers, writing } = parsed.data;

  // El examen se rearma en el servidor (semana actual o la anterior si empezó justo al cambiar).
  const now = new Date();
  const current = Number(weekSeed(now));
  if (Number(seed) !== current && Number(seed) !== current - 1) return NextResponse.json({ error: "Este examen ya venció. Recarga la página." }, { status: 400 });
  const paper = buildExam(profile.level, seed, profile.focus);

  const task = writingTaskById(paper.writing.id)!;
  let writingFeedback = null;
  let writingScore = 0;
  if (wordCount(writing) >= 3) {
    try {
      writingFeedback = await evaluateText({ profile, kind: "writing", task: taskForAi(task), text: writing, attemptNo: 1, minWords: task.minWords, general: task.topic === "general" });
      writingScore = writingScoreFrom(writingFeedback, task.minWords);
    } catch (error) {
      console.error("exam/writing", error);
      return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
    }
  }

  const result = scoreExam(paper, answers, writingScore);
  const minutes = Math.min(EXAM_MINUTES + 5, Math.max(1, Math.ceil((now.getTime() - startedAt) / 60000)));

  await prisma.$transaction([
    prisma.exam.create({
      data: {
        userId: profile.id,
        kind: "WEEKLY",
        startedAt: new Date(Math.min(startedAt, now.getTime())),
        finishedAt: now,
        scores: { ...result, previousLevel: profile.level, seed, answers, writingText: writing },
        estimatedLevel: result.newLevel,
      },
    }),
    // Modo fácil automático: se apaga al subir de nivel y se enciende si en A1 le va muy mal.
    prisma.profile.update({ where: { id: profile.id }, data: { level: result.newLevel, ...easyModeAfterExam(profile.level, result) } }),
    prisma.studySession.create({ data: { userId: profile.id, module: "EXAM", minutes, startedAt: new Date(Math.min(startedAt, now.getTime())) } }),
    // El plan de hoy se rehace con los nuevos puntos débiles.
    prisma.dailyPlan.deleteMany({ where: { userId: profile.id, dayKey: localDayKey(now, profile.timeZone) } }),
    ...(writingFeedback
      ? [
          prisma.errorLog.createMany({
            data: writingFeedback.errors.map((e) => ({ userId: profile.id, module: "EXAM" as const, category: e.category, original: e.original, correction: e.correction, explanation: e.explanation })),
          }),
        ]
      : []),
  ]);
  revalidatePath("/", "layout");
  return NextResponse.json({ result, previousLevel: profile.level, writingFeedback });
}
