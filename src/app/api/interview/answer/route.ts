import { NextResponse } from "next/server";
import { z } from "zod";
import { aiErrorMessage } from "@/lib/ai";
import { apiProfile } from "@/lib/auth/apiUser";
import { evaluateText } from "@/lib/coach/evaluateText";
import { canMoveOn, shouldRevealAnswer } from "@/lib/coach/persona";
import { prisma } from "@/lib/db";
import { minWordsFor, questionById } from "@/lib/interview/questions";

const bodySchema = z.object({
  questionId: z.string().max(20),
  text: z.string().trim().min(1, "Responde primero.").max(2000, "Máximo 2000 caracteres."),
  attemptNo: z.number().int().min(1).max(50),
  inputMode: z.enum(["voice", "text"]).default("text"),
});

export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Petición inválida." }, { status: 400 });
  const { questionId, text, attemptNo, inputMode } = parsed.data;
  const question = questionById(questionId);
  if (!question) return NextResponse.json({ error: "Esa pregunta no existe." }, { status: 404 });
  const minWords = minWordsFor(profile.level);

  let feedback;
  try {
    feedback = await evaluateText({
      profile,
      kind: "interview",
      general: question.topic === "general",
      task: `${question.topic === "general" ? "Job interview in English (any kind of job)." : "Job interview for a bilingual (Spanish/English) IT support position."}
Interviewer's question: "${question.question}"
What a good answer includes (in Spanish): ${question.tip}
Answer given by ${inputMode === "voice" ? "voice (speech recognition)" : "typing"}. Minimum length: ${minWords} words.`,
      text,
      attemptNo,
      minWords,
    });
  } catch (error) {
    console.error("interview/answer", error);
    return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
  }

  await prisma.$transaction([
    prisma.attempt.create({
      data: {
        userId: profile.id,
        module: "INTERVIEW",
        prompt: question.question,
        response: text,
        correct: feedback.acceptable,
        attemptNo,
        score: feedback.acceptable ? 100 : Math.max(0, 100 - feedback.errors.length * 10),
        feedback: { questionId, inputMode, ...feedback },
      },
    }),
    prisma.errorLog.createMany({
      data: feedback.errors.map((e) => ({ userId: profile.id, module: "INTERVIEW" as const, category: e.category, original: e.original, correction: e.correction, explanation: e.explanation })),
    }),
  ]);
  return NextResponse.json({ feedback, canReveal: shouldRevealAnswer(attemptNo, profile.maxAttempts), canMoveOn: canMoveOn(attemptNo, profile.maxAttempts) });
}
