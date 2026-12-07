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

const MODULE_NAMES: Record<string, string> = {
  CONVERSATION: "Llamadas",
  LISTENING: "Escucha",
  WRITING: "Escritura",
  READING: "Lectura",
  VOCABULARY: "Tarjetas",
  PRONUNCIATION: "Pronunciación",
  INTERVIEW: "Entrevista",
  EXAM: "Examen",
};

/** Detalle del panel de progreso: tiempo y precisión por módulo, exámenes y errores recientes. */
export async function getProgressDetails(profile: Profile, now = new Date()) {
  const week = new Date(now.getTime() - 7 * DAY_MS);
  const month = new Date(now.getTime() - 30 * DAY_MS);
  const [minutes, firstTries, exams, recentErrors] = await Promise.all([
    prisma.studySession.groupBy({ by: ["module"], where: { userId: profile.id, startedAt: { gte: week } }, _sum: { minutes: true } }),
    prisma.attempt.groupBy({ by: ["module", "correct"], where: { userId: profile.id, attemptNo: 1, createdAt: { gte: month } }, _count: { _all: true } }),
    prisma.exam.findMany({ where: { userId: profile.id, finishedAt: { not: null } }, orderBy: { finishedAt: "desc" }, take: 8, select: { id: true, kind: true, finishedAt: true, estimatedLevel: true, scores: true } }),
    prisma.errorLog.findMany({ where: { userId: profile.id }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, category: true, original: true, correction: true, explanation: true, module: true } }),
  ]);

  const accuracy = new Map<string, { ok: number; total: number }>();
  for (const g of firstTries) {
    const a = accuracy.get(g.module) ?? { ok: 0, total: 0 };
    a.total += g._count._all;
    if (g.correct) a.ok += g._count._all;
    accuracy.set(g.module, a);
  }

  return {
    moduleMinutes: minutes
      .map((m) => ({ module: m.module, name: MODULE_NAMES[m.module] ?? m.module, minutes: m._sum.minutes ?? 0 }))
      .sort((a, b) => b.minutes - a.minutes),
    accuracy: [...accuracy.entries()]
      .map(([module, a]) => ({ module, name: MODULE_NAMES[module] ?? module, pct: Math.round((a.ok / a.total) * 100), total: a.total }))
      .sort((a, b) => a.pct - b.pct),
    exams: exams.map((e) => {
      const s = (e.scores ?? {}) as { overall?: number; skills?: Record<string, number>; total?: number };
      return { id: e.id, kind: e.kind, date: e.finishedAt!, level: e.estimatedLevel, overall: s.overall ?? null, skills: s.skills ?? null };
    }),
    recentErrors: recentErrors.map((e) => ({ ...e, moduleName: MODULE_NAMES[e.module] ?? e.module })),
  };
}
