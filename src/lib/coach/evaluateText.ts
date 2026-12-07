import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { generateStructured, isMockAi } from "@/lib/ai";
import { mockTextEvaluate } from "@/lib/ai/mockCoach";
import { buildTextCoachMessage, buildTextCoachPrompt } from "./textPrompt";
import { normalizeTextFeedback, textFeedbackSchema } from "./textFeedback";

/** Corrige un texto con la IA (o el coach de prueba) y aplica las reglas de aceptación de la app. */
export async function evaluateText(opts: {
  profile: Profile;
  kind: "writing" | "interview";
  task: string;
  text: string;
  attemptNo: number;
  minWords: number;
  general?: boolean;
}) {
  const raw = isMockAi()
    ? mockTextEvaluate(opts.text)
    : await generateStructured({
        system: buildTextCoachPrompt(opts.kind, opts.profile.level, opts.profile.severity, opts.general),
        user: buildTextCoachMessage(opts.task, opts.text, opts.attemptNo),
        schema: textFeedbackSchema,
        effort: "low",
      });
  return normalizeTextFeedback(raw, opts.profile.severity, opts.attemptNo, { text: opts.text, minWords: opts.minWords });
}
