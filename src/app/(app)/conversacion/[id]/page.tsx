import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { SCENARIOS, scenarioById } from "@/lib/conversation/scenarios";
import { CallScreen } from "./CallScreen";

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ id: s.id }));
}

async function CallContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scenario = scenarioById(id);
  if (!scenario) notFound();
  const profile = await requireProfile();
  return (
    <CallScreen
      scenario={{ id: scenario.id, title: scenario.title, opener: scenario.opener, tips: scenario.tips, level: scenario.level }}
      severity={profile.severity}
      maxAttempts={profile.maxAttempts}
      ttsRate={profile.ttsRate}
    />
  );
}

export default function CallPage({ params }: PageProps<"/conversacion/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CallContent params={params} />
    </Suspense>
  );
}
