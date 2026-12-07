import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { aiErrorMessage, generateStructured, isMockAi } from "@/lib/ai";
import { finishSchema } from "@/lib/assessment/fullApi";
import { FULL_ITEMS } from "@/lib/assessment/fullBank";
import { nextLevel, overallLevel, receptiveLevel, skillLevel, writingTaskFor } from "@/lib/assessment/fullEngine";
import { hasSpeech, mockSpeakingEval, profileLevel, SPEAKING_SYSTEM, speakingEvalSchema, speakingUserMessage } from "@/lib/assessment/speaking";
import { FULL_WRITING_SYSTEM, fullWritingEvalSchema, fullWritingMessage, mockFullWriting } from "@/lib/assessment/writing";

/** Evaluación completa: califica todo, guarda el resultado (sin cambiar el nivel del plan). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = finishSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Respuestas inválidas." }, { status: 400 });
  const { seed, speaking, writing, startedAt } = parsed.data;
  const answers = Object.fromEntries(Object.entries(parsed.data.answers).filter(([id]) => FULL_ITEMS.some((i) => i.id === id)));
  if (nextLevel(answers)) return NextResponse.json({ error: "Aún faltan preguntas por responder." }, { status: 400 });

  const receptive = receptiveLevel(answers);
  const task = writingTaskFor(receptive);
  const words = writing.split(/\s+/).filter(Boolean).length;

  let speakingEval = null;
  let writingEval = null;
  try {
    [speakingEval, writingEval] = await Promise.all([
      hasSpeech(speaking)
        ? isMockAi()
          ? mockSpeakingEval(speaking)
          : generateStructured({ system: SPEAKING_SYSTEM, user: speakingUserMessage(speaking), schema: speakingEvalSchema, effort: "medium" })
        : null,
      words >= 2
        ? isMockAi()
          ? mockFullWriting(writing)
          : generateStructured({ system: FULL_WRITING_SYSTEM, user: fullWritingMessage(task.prompt, task.minWords, writing), schema: fullWritingEvalSchema, effort: "medium" })
        : null,
    ]);
  } catch (error) {
    console.error("evaluacion-completa", error);
    return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
  }

  const spoken = speakingEval?.level ?? "PRE_A1";
  const written = writingEval?.level ?? "PRE_A1";
  const overall = overallLevel(receptive, spoken, written);
  const skills = {
    grammar: skillLevel("grammar", answers),
    vocab: skillLevel("vocab", answers),
    reading: skillLevel("reading", answers),
    listening: skillLevel("listening", answers),
    speaking: spoken,
    writing: written,
  };
  const answered = Object.keys(answers).length;
  const correct = Object.values(answers).filter((v) => v === 0).length;
  const result = { overall, receptive, skills, answered, correct, speaking: speakingEval, writing: writingEval, writingTask: task.prompt };

  const now = new Date();
  const exam = await prisma.exam.create({
    data: {
      userId: profile.id,
      kind: "FULL",
      startedAt: new Date(Math.min(startedAt, now.getTime())),
      finishedAt: now,
      scores: { ...result, seed, answers, speakingAnswers: speaking, writingText: writing },
      estimatedLevel: profileLevel(overall),
    },
    select: { id: true },
  });
  revalidatePath("/progreso");
  return NextResponse.json({ ...result, examId: exam.id, currentLevel: profile.level });
}
