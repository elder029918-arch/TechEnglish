import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { MASTER_AFTER, reviewQueue } from "@/lib/review/queue";
import { ReviewSession } from "./ReviewSession";

async function RepasoContent() {
  const profile = await requireProfile();
  const { items, pending } = await reviewQueue(profile.id);
  return <ReviewSession items={items} pending={pending} masterAfter={MASTER_AFTER} severity={profile.severity} maxAttempts={profile.maxAttempts} ttsRate={profile.ttsRate} />;
}

export default function RepasoPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RepasoContent />
    </Suspense>
  );
}
