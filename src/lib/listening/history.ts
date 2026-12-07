import "server-only";
import { prisma } from "@/lib/db";
import type { SentenceHistory } from "./session";

interface AttemptMeta {
  sentenceId?: string;
  captions?: boolean;
}

/** Historial de escucha del usuario (últimos 60 días), por frase. */
export async function listeningHistory(userId: string, now = new Date()): Promise<Map<string, SentenceHistory>> {
  const rows = await prisma.attempt.findMany({
    where: { userId, module: "LISTENING", correct: true, createdAt: { gte: new Date(now.getTime() - 60 * 864e5) } },
    select: { feedback: true, createdAt: true },
  });
  const map = new Map<string, SentenceHistory>();
  for (const r of rows) {
    const meta = (r.feedback ?? {}) as AttemptMeta;
    if (!meta.sentenceId) continue;
    const h = map.get(meta.sentenceId) ?? { mastered: 0, lastAt: 0 };
    if (!meta.captions) h.mastered++;
    h.lastAt = Math.max(h.lastAt, r.createdAt.getTime());
    map.set(meta.sentenceId, h);
  }
  return map;
}
