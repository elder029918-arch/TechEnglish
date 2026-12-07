import "server-only";
import { prisma } from "@/lib/db";
import { canonical } from "@/lib/listening/check";

/** Aciertos seguidos (a la primera) para dar un error por dominado. */
export const MASTER_AFTER = 2;
export const ROUND_SIZE = 8;

export type ReviewMode = "elige" | "escribe";

export interface ReviewItem {
  id: string;
  category: string;
  original: string;
  /** Solo en «elige»: las dos opciones (el orden no revela la correcta). */
  options?: string[];
  mode: ReviewMode;
}

const keyOf = (original: string, correction: string) => `${canonical(original)}|${canonical(correction)}`;

/** Errores pendientes del usuario, sin repetidos: primero los nunca repasados y los más recientes. */
export async function reviewQueue(userId: string, limit = ROUND_SIZE): Promise<{ items: ReviewItem[]; pending: number }> {
  const rows = await prisma.errorLog.findMany({
    where: { userId, masteredAt: null },
    orderBy: [{ lastReviewedAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }],
    take: 300,
    select: { id: true, category: true, original: true, correction: true },
  });
  const seen = new Set<string>();
  const unique = rows.filter((r) => {
    const k = keyOf(r.original, r.correction);
    if (!r.original.trim() || !r.correction.trim() || canonical(r.original) === canonical(r.correction) || r.correction.length > 200 || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const items = unique.slice(0, limit).map((r, i): ReviewItem => {
    // Se alternan: elegir la forma correcta y escribirla tú.
    const mode: ReviewMode = i % 2 === 0 ? "elige" : "escribe";
    const options = r.id.charCodeAt(0) % 2 ? [r.correction, r.original] : [r.original, r.correction];
    return { id: r.id, category: r.category, original: r.original, mode, ...(mode === "elige" ? { options } : {}) };
  });
  return { items, pending: unique.length };
}

/** Marca el error (y sus copias idénticas) según el resultado. Devuelve si quedó dominado. */
export async function recordReview(userId: string, id: string, firstTryCorrect: boolean, attemptNo: number) {
  const err = await prisma.errorLog.findFirst({ where: { id, userId } });
  if (!err) return null;
  const same = { userId, original: err.original, correction: err.correction };
  if (attemptNo > 1) {
    await prisma.errorLog.updateMany({ where: same, data: { lastReviewedAt: new Date() } });
    return { err, mastered: false };
  }
  const reviewOk = firstTryCorrect ? err.reviewOk + 1 : 0;
  const mastered = reviewOk >= MASTER_AFTER;
  await prisma.errorLog.updateMany({ where: same, data: { reviewOk, lastReviewedAt: new Date(), masteredAt: mastered ? new Date() : null } });
  return { err, mastered };
}
