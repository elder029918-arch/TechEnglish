import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { EXAM_EVERY_DAYS } from "@/lib/exam/build";
import type { ExamResult, Skill } from "@/lib/exam/scoring";
import { currentShift } from "@/lib/progress/shift";
import { localDayKey } from "@/lib/progress/streak";
import { isYouth, onPath } from "@/lib/beginner/profile";
import { buildPlan, type PlanMode, nextBlock, planProgress, type PlanBlock, type PlanModule } from "./plan";

/** Plan de hoy (se crea la primera vez que se abre y queda fijo durante el día) con su avance. */
export async function getTodayPlan(profile: Profile, now = new Date()) {
  const dayKey = localDayKey(now, profile.timeZone);
  let plan = await prisma.dailyPlan.findUnique({ where: { userId_dayKey: { userId: profile.id, dayKey } } });
  let lastExam: { finishedAt: Date | null; scores: unknown } | null = null;
  if (!plan) {
    const [exam, topErr] = await Promise.all([
      prisma.exam.findFirst({ where: { userId: profile.id, kind: "WEEKLY", finishedAt: { not: null } }, orderBy: { finishedAt: "desc" }, select: { finishedAt: true, scores: true } }),
      prisma.errorLog.groupBy({ by: ["category"], where: { userId: profile.id }, _count: { _all: true }, orderBy: { _count: { category: "desc" } }, take: 1 }),
    ]);
    lastExam = exam;
    const weak: Skill[] = (exam?.scores as ExamResult | null)?.weak ?? [];
    const since = exam?.finishedAt ?? profile.placedAt ?? profile.createdAt;
    const examDue = now.getTime() - since.getTime() >= EXAM_EVERY_DAYS * 864e5;
    const mode: PlanMode = onPath(profile) ? "path" : isYouth(profile.birthYear, now) ? "youth" : "adult";
    const blocks = buildPlan({ mode, goalMinutes: profile.dailyGoalMinutes, weak, examDue, topError: topErr[0]?.category ?? null });
    plan = await prisma.dailyPlan.upsert({
      where: { userId_dayKey: { userId: profile.id, dayKey } },
      create: { userId: profile.id, dayKey, blocks: blocks as unknown as object },
      update: {},
    });
  }
  const blocks = plan.blocks as unknown as PlanBlock[];

  const sessions = await prisma.studySession.findMany({
    where: { userId: profile.id, startedAt: { gte: new Date(now.getTime() - 36 * 3600e3) } },
    select: { module: true, minutes: true, startedAt: true },
  });
  const byModule: Partial<Record<PlanModule, number>> = {};
  for (const s of sessions) {
    if (localDayKey(s.startedAt, profile.timeZone) !== dayKey) continue;
    const m = s.module as PlanModule;
    byModule[m] = (byModule[m] ?? 0) + s.minutes;
  }
  const progress = planProgress(blocks, byModule);
  const shift = currentShift(now, profile.timeZone);
  return { dayKey, progress, next: nextBlock(progress, shift === "noche" ? "tarde" : shift), shift, lastExam };
}
