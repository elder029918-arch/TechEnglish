import "server-only";
import { prisma } from "@/lib/db";
import { READING_TEXTS, type ReadingText } from "./texts";

/** Textos con todas las preguntas respondidas bien (alguna vez). */
export async function completedTexts(userId: string, texts: ReadingText[] = READING_TEXTS): Promise<Set<string>> {
  const rows = await prisma.attempt.findMany({ where: { userId, module: "READING", correct: true }, select: { feedback: true } });
  const answered = new Map<string, Set<number>>();
  for (const r of rows) {
    const f = r.feedback as { textId?: string; q?: number } | null;
    if (!f?.textId || typeof f.q !== "number") continue;
    if (!answered.has(f.textId)) answered.set(f.textId, new Set());
    answered.get(f.textId)!.add(f.q);
  }
  return new Set(texts.filter((t) => (answered.get(t.id)?.size ?? 0) >= t.questions.length).map((t) => t.id));
}
