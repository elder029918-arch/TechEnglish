import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { levelIndex } from "@/lib/levels";
import { WRITING_TASKS, writingTaskById } from "@/lib/writing/tasks";
import { WritingScreen } from "./WritingScreen";

export function generateStaticParams() {
  return WRITING_TASKS.map((t) => ({ id: t.id }));
}

async function WritingContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = writingTaskById(id);
  if (!task) notFound();
  const profile = await requireProfile();
  const mine = levelIndex(profile.level);
  const next = WRITING_TASKS.find((t) => t.id !== task.id && levelIndex(t.level) >= mine && WRITING_TASKS.indexOf(t) > WRITING_TASKS.indexOf(task));
  return <WritingScreen key={task.id} task={task} nextId={next?.id ?? null} severity={profile.severity} ttsRate={profile.ttsRate} />;
}

export default function WritingPage({ params }: PageProps<"/escritura/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WritingContent params={params} />
    </Suspense>
  );
}
