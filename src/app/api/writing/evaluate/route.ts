import { NextResponse } from "next/server";
import { z } from "zod";
import { aiErrorMessage } from "@/lib/ai";
import { apiProfile } from "@/lib/auth/apiUser";
import { evaluateText } from "@/lib/coach/evaluateText";
import { canMoveOn, shouldRevealAnswer } from "@/lib/coach/persona";
import { prisma } from "@/lib/db";
import { findWriting } from "@/lib/generated/store";
import { taskForAi, writingTaskById } from "@/lib/writing/tasks";

const bodySchema = z.object({
  taskId: z.string().max(60),
  text: z.string().trim().min(1, "Escribe tu respuesta primero.").max(3000, "Máximo 3000 caracteres."),
  attemptNo: z.number().int().min(1).max(50),
});

export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Petición inválida." }, { status: 400 });
  const { taskId, text, attemptNo } = parsed.data;
  const task = await findWriting(profile.id, taskId, writingTaskById);
  if (!task) return NextResponse.json({ error: "Esa tarea no existe." }, { status: 404 });

  let feedback;
  try {
    feedback = await evaluateText({ profile, kind: "writing", task: taskForAi(task), text, attemptNo, minWords: task.minWords, general: task.topic === "general" });
  } catch (error) {
    console.error("writing/evaluate", error);
    return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
  }

  await prisma.$transaction([
    prisma.attempt.create({
      data: {
        userId: profile.id,
        module: "WRITING",
        prompt: task.message,
        response: text,
        correct: feedback.acceptable,
        attemptNo,
        score: feedback.acceptable ? 100 : Math.max(0, 100 - feedback.errors.length * 10),
        feedback: { taskId, ...feedback },
      },
    }),
    prisma.errorLog.createMany({
      data: feedback.errors.map((e) => ({ userId: profile.id, module: "WRITING" as const, category: e.category, original: e.original, correction: e.correction, explanation: e.explanation })),
    }),
  ]);
  return NextResponse.json({ feedback, canReveal: shouldRevealAnswer(attemptNo, profile.maxAttempts), canMoveOn: canMoveOn(attemptNo, profile.maxAttempts) });
}
