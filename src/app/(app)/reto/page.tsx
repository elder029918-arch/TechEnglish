import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { buildChallenge, CHALLENGE_SECONDS } from "@/lib/challenge/build";
import { prisma } from "@/lib/db";
import { ChallengeGame } from "./ChallengeGame";

async function RetoContent() {
  const profile = await requireProfile();
  const stats = await prisma.attempt.aggregate({ where: { userId: profile.id, module: "CHALLENGE" }, _max: { score: true }, _count: { _all: true } });
  // Cada partida usa otra semilla: las preguntas cambian al jugar de nuevo.
  const questions = buildChallenge(profile.level, profile.focus, `${profile.id}:${stats._count._all}`);
  return <ChallengeGame key={stats._count._all} questions={questions} best={stats._max.score ?? 0} seconds={CHALLENGE_SECONDS} severity={profile.severity} ttsRate={profile.ttsRate} />;
}

export default function RetoPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RetoContent />
    </Suspense>
  );
}
