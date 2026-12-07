import "server-only";
import type { Module } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db";

/** Ids (guardados en Attempt.feedback[key]) que el usuario ya completó bien en un módulo. */
export async function completedIds(userId: string, module: Module, key: string): Promise<Set<string>> {
  const rows = await prisma.attempt.findMany({ where: { userId, module, correct: true }, select: { feedback: true } });
  const out = new Set<string>();
  for (const r of rows) {
    const v = (r.feedback as Record<string, unknown> | null)?.[key];
    if (typeof v === "string") out.add(v);
  }
  return out;
}
