import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { publicItems } from "@/lib/placement/bank";
import { WRITING_TASK } from "@/lib/placement/writing";
import { PlacementTest } from "./PlacementTest";

async function EvaluacionContent() {
  const profile = await requireProfile();
  return <PlacementTest items={publicItems()} task={WRITING_TASK} retake={Boolean(profile.placedAt)} ttsRate={profile.ttsRate} />;
}

export default function EvaluacionPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EvaluacionContent />
    </Suspense>
  );
}
