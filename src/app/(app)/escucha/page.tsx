import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { listeningHistory } from "@/lib/listening/history";
import { generatedSentences } from "@/lib/generated/store";
import { pickSession, sessionBank } from "@/lib/listening/session";
import { ListeningSession } from "./ListeningSession";

async function EscuchaContent() {
  const profile = await requireProfile();
  const history = await listeningHistory(profile.id);
  const items = pickSession(profile.level, history, undefined, sessionBank(profile.focus, await generatedSentences(profile.id))).map(({ id, level, marked, es }) => ({ id, level, marked, es }));
  const mastered = [...history.values()].filter((h) => h.mastered > 0).length;
  return <ListeningSession items={items} mastered={mastered} severity={profile.severity} maxAttempts={profile.maxAttempts} defaultRate={profile.ttsRate} />;
}

export default function EscuchaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EscuchaContent />
    </Suspense>
  );
}
