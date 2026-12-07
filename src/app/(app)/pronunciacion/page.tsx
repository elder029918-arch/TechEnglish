import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { listeningHistory } from "@/lib/listening/history";
import { generatedSentences } from "@/lib/generated/store";
import { pickSession, sessionBank } from "@/lib/listening/session";
import { PASS_SCORE } from "@/lib/pronunciation/score";
import { PronunciationSession } from "./PronunciationSession";

async function PronunciacionContent() {
  const profile = await requireProfile();
  const history = await listeningHistory(profile.id, new Date(), "PRONUNCIATION");
  const items = pickSession(profile.level, history, undefined, sessionBank(profile.focus, await generatedSentences(profile.id))).map(({ id, level, marked, es }) => ({ id, level, marked, es }));
  const mastered = [...history.values()].filter((h) => h.mastered > 0).length;
  return (
    <PronunciationSession
      items={items}
      mastered={mastered}
      severity={profile.severity}
      maxAttempts={profile.maxAttempts}
      passScore={PASS_SCORE[profile.severity]}
      ttsRate={profile.ttsRate}
    />
  );
}

export default function PronunciacionPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PronunciacionContent />
    </Suspense>
  );
}
