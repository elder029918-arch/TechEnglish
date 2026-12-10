import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { allLessons, lessonById } from "@/lib/beginner/curriculum";
import { isUnlocked } from "@/lib/beginner/progress";
import { loadDone } from "@/lib/beginner/save";
import { LessonPlayer } from "./LessonPlayer";

export function generateStaticParams() {
  return allLessons().map((l) => ({ leccion: l.id }));
}

async function LessonContent({ params }: { params: Promise<{ leccion: string }> }) {
  const { leccion } = await params;
  const profile = await requireProfile();
  const lesson = lessonById(leccion);
  // Una lección que no existe o que todavía está bloqueada vuelve al camino.
  if (!lesson) redirect("/principiante");
  const done = await loadDone(profile.id);
  if (!isUnlocked(lesson.id, done, profile.pathStartUnit)) redirect("/principiante");
  return <LessonPlayer lesson={lesson} ttsRate={profile.ttsRate} />;
}

export default function LessonPage({ params }: PageProps<"/principiante/[leccion]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LessonContent params={params} />
    </Suspense>
  );
}
