import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { localDayKey } from "./streak";
import { dailyXpGoal, xpForAttempt, xpForReview } from "./xp";

/** XP ganado hoy (día local del usuario) y su meta. */
export async function getTodayXp(profile: Pick<Profile, "id" | "timeZone" | "dailyGoalMinutes">, now = new Date()) {
  const since = new Date(now.getTime() - 36 * 3600 * 1000);
  const today = localDayKey(now, profile.timeZone);
  const isToday = (d: Date) => localDayKey(d, profile.timeZone) === today;
  const [attempts, reviews] = await Promise.all([
    prisma.attempt.findMany({ where: { userId: profile.id, createdAt: { gte: since } }, select: { module: true, correct: true, attemptNo: true, score: true, createdAt: true } }),
    prisma.review.findMany({ where: { userId: profile.id, reviewedAt: { gte: since } }, select: { quality: true, reviewedAt: true } }),
  ]);
  const xp =
    attempts.filter((a) => isToday(a.createdAt)).reduce((t, a) => t + xpForAttempt(a), 0) +
    reviews.filter((r) => isToday(r.reviewedAt)).reduce((t, r) => t + xpForReview(r.quality), 0);
  return { xp, goal: dailyXpGoal(profile.dailyGoalMinutes), day: today };
}
