import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { prisma } from "@/lib/db";
import { buildExam, EXAM_EVERY_DAYS, weekSeed } from "@/lib/exam/build";
import type { ExamResult } from "@/lib/exam/scoring";
import { ExamScreen } from "./ExamScreen";

async function ExamenContent() {
  const profile = await requireProfile();
  const now = new Date();
  const seed = weekSeed(now);
  const last = await prisma.exam.findFirst({ where: { userId: profile.id, kind: "WEEKLY" }, orderBy: { startedAt: "desc" } });
  const nextDue = last?.finishedAt ? new Date(last.finishedAt.getTime() + EXAM_EVERY_DAYS * 864e5) : null;
  const lastInfo = last?.finishedAt
    ? {
        date: last.finishedAt.toISOString(),
        level: last.estimatedLevel ?? profile.level,
        overall: (last.scores as unknown as ExamResult | null)?.overall ?? 0,
        nextDue: nextDue!.toISOString(),
        due: nextDue!.getTime() <= now.getTime(),
      }
    : null;
  return <ExamScreen paper={buildExam(profile.level, seed, profile.focus)} seed={seed} last={lastInfo} severity={profile.severity} ttsRate={profile.ttsRate} />;
}

export default function ExamenPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ExamenContent />
    </Suspense>
  );
}
