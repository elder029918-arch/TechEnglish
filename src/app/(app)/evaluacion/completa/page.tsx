import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { FullAssessment } from "./FullAssessment";

async function CompletaContent() {
  const profile = await requireProfile();
  return <FullAssessment ttsRate={profile.ttsRate} currentLevel={profile.level} />;
}

export default function EvaluacionCompletaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CompletaContent />
    </Suspense>
  );
}
