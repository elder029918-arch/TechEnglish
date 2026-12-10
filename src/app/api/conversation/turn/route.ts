import { NextResponse } from "next/server";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { aiErrorMessage, generateStructured, isMockAi } from "@/lib/ai";
import { mockEvaluate } from "@/lib/ai/mockCoach";
import { nextStep, normalizeFeedback, turnFeedbackSchema, turnRequestSchema } from "@/lib/conversation/feedback";
import { isYouth } from "@/lib/beginner/profile";
import { buildSystemPrompt, buildTurnMessage } from "@/lib/conversation/prompt";
import { scenarioById } from "@/lib/conversation/scenarios";
import { findScenario } from "@/lib/generated/store";
import { forgiveMessage } from "@/lib/coach/persona";

export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });

  const parsed = turnRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Petición inválida." }, { status: 400 });
  }
  const req = parsed.data;
  const scenario = await findScenario(profile.id, req.scenarioId, scenarioById);
  if (!scenario) return NextResponse.json({ error: "Esa llamada no existe." }, { status: 404 });

  let raw;
  try {
    raw = isMockAi()
      ? mockEvaluate(req)
      : await generateStructured({
          system: buildSystemPrompt(scenario, profile.level, profile.severity, profile.easyMode, isYouth(profile.birthYear, new Date())),
          user: buildTurnMessage(req, scenario.opener, scenario.topic === "general"),
          schema: turnFeedbackSchema,
        });
  } catch (error) {
    console.error("conversation/turn", error);
    return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
  }

  const easy = profile.easyMode;
  const feedback = normalizeFeedback(raw, profile.severity, req.attemptNo, { utterance: req.utterance, inputMode: req.inputMode, accept: req.accept, easy });
  const step = nextStep(feedback, req.attemptNo, profile.maxAttempts, easy);
  // Tras varios intentos se sigue con la versión corregida: mensaje de ánimo en vez de regaño.
  if (step.kind === "advance" && step.forgiven) feedback.scold = forgiveMessage(feedback.errors.length);
  const prompt = req.history.findLast((h) => h.role === "customer")?.text ?? scenario.opener;

  await prisma.$transaction([
    prisma.attempt.create({
      data: {
        userId: profile.id,
        module: "CONVERSATION",
        prompt,
        response: req.utterance,
        correct: feedback.acceptable,
        attemptNo: req.attemptNo,
        feedback: { scenarioId: scenario.id, inputMode: req.inputMode, ...feedback },
      },
    }),
    prisma.errorLog.createMany({
      data: feedback.errors.map((e) => ({
        userId: profile.id,
        module: "CONVERSATION" as const,
        category: e.category,
        original: e.original,
        correction: e.correction,
        explanation: e.explanation,
      })),
    }),
  ]);

  return NextResponse.json({ feedback, step });
}
