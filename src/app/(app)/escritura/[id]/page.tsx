import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { inFocus } from "@/lib/focus";
import { findWriting } from "@/lib/generated/store";
import { levelIndex } from "@/lib/levels";
import { WRITING_TASKS, writingTaskById } from "@/lib/writing/tasks";
import { WritingScreen } from "./WritingScreen";

export function generateStaticParams() {
  return WRITING_TASKS.map((t) => ({ id: t.id }));
}

async function WritingContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile();
  const task = await findWriting(profile.id, id, writingTaskById);
  if (!task) notFound();
  const mine = levelIndex(profile.level);
  const i = WRITING_TASKS.indexOf(task);
  const next = i < 0 ? undefined : WRITING_TASKS.find((t, k) => k > i && levelIndex(t.level) >= mine && inFocus(t.topic, profile.focus));
  return <WritingScreen key={task.id} task={task} nextId={next?.id ?? null} severity={profile.severity} ttsRate={profile.ttsRate} />;
}

export default function WritingPage({ params }: PageProps<"/escritura/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WritingContent params={params} />
    </Suspense>
  );
}
