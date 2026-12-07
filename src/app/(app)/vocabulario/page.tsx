import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { getVocabSession } from "@/lib/vocab/session";
import { VocabSession } from "./VocabSession";
import { AddCardForm } from "./AddCardForm";

async function VocabularioContent() {
  const profile = await requireProfile();
  const { cards, stats } = await getVocabSession(profile);
  return (
    <div className="space-y-5">
      <VocabSession cards={cards} stats={stats} severity={profile.severity} maxAttempts={profile.maxAttempts} ttsRate={profile.ttsRate} />
      <AddCardForm />
    </div>
  );
}

export default function VocabularioPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <VocabularioContent />
    </Suspense>
  );
}
