import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { currentShift } from "@/lib/progress/shift";
import type { Skill } from "@/lib/exam/scoring";
import { SKILL_KEYS, SKILL_MODULES, skillLevels, type SkillKey, type SkillSignals } from "@/lib/progress/skills";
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
  REVIEW: "Mis errores",
  CHALLENGE: "Reto 60 s",
  LESSON: "Camino principiante",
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
      const s = (e.scores ?? {}) as { overall?: number | string; skills?: Record<string, number>; total?: number };
      // En la evaluación completa «overall» es el nivel (p. ej. "PRE_A1"), no un porcentaje.
      const full = e.kind === "FULL";
      const level = full && s.overall === "PRE_A1" ? "Antes de A1" : e.estimatedLevel;
      return { id: e.id, kind: e.kind, date: e.finishedAt!, level, overall: typeof s.overall === "number" ? s.overall : null, skills: full ? null : (s.skills ?? null) };
    }),
    recentErrors: recentErrors.map((e) => ({ ...e, moduleName: MODULE_NAMES[e.module] ?? e.module })),
  };
}

/** Nivel estimado de cada habilidad (precisión de 30 días + último examen semanal). */
export async function getSkillLevels(profile: Profile, now = new Date()) {
  const month = new Date(now.getTime() - 30 * DAY_MS);
  const [firstTries, reviews, exam] = await Promise.all([
    prisma.attempt.groupBy({ by: ["module", "correct"], where: { userId: profile.id, attemptNo: 1, createdAt: { gte: month } }, _count: { _all: true } }),
    prisma.review.groupBy({ by: ["quality"], where: { userId: profile.id, reviewedAt: { gte: month } }, _count: { _all: true } }),
    prisma.exam.findFirst({ where: { userId: profile.id, kind: "WEEKLY", finishedAt: { gte: new Date(now.getTime() - 45 * DAY_MS) } }, orderBy: { finishedAt: "desc" }, select: { scores: true } }),
  ]);
  const signals: Partial<Record<SkillKey, SkillSignals>> = {};
  const add = (k: SkillKey, ok: number, total: number) => {
    const s = (signals[k] ??= { ok: 0, total: 0 });
    s.ok += ok;
    s.total += total;
  };
  for (const g of firstTries) {
    const key = SKILL_KEYS.find((k) => SKILL_MODULES[k].includes(g.module));
    if (key) add(key, g.correct ? g._count._all : 0, g._count._all);
  }
  for (const r of reviews) add("vocab", r.quality >= 3 ? r._count._all : 0, r._count._all);
  const examSkills = (exam?.scores as { skills?: Partial<Record<Skill, number>> } | null)?.skills;
  if (examSkills) {
    for (const [k, v] of Object.entries(examSkills) as [Skill, number][]) {
      if (typeof v === "number") (signals[k] ??= { ok: 0, total: 0 }).exam = v;
    }
  }
  return skillLevels(profile.level, signals);
}
