import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { currentShift } from "@/lib/progress/shift";
import { summarizeStudy } from "@/lib/progress/summary";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Datos del panel: resumen de estudio, palabras aprendidas y errores frecuentes. */
export async function getDashboardData(profile: Profile, now = new Date()) {
  const since = new Date(now.getTime() - 60 * DAY_MS);
  const [sessions, learnedWords, topErrors] = await Promise.all([
    prisma.studySession.findMany({
      where: { userId: profile.id, startedAt: { gte: since } },
      select: { startedAt: true, minutes: true },
    }),
    // "Aprendida" = 3 o más repasos correctos seguidos en SM-2.
    prisma.card.count({ where: { userId: profile.id, repetitions: { gte: 3 } } }),
    prisma.errorLog.groupBy({
      by: ["category"],
      where: { userId: profile.id },
      _count: { _all: true },
      orderBy: { _count: { category: "desc" } },
      take: 5,
    }),
  ]);
  return {
    summary: summarizeStudy(sessions, { timeZone: profile.timeZone, dailyGoalMinutes: profile.dailyGoalMinutes, now }),
    shift: currentShift(now, profile.timeZone),
    learnedWords,
    topErrors: topErrors.map((g) => ({ category: g.category, count: g._count._all })),
  };
}
