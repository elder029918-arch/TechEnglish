import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { READING_TEXTS, readingTextById, shuffledOptions } from "@/lib/reading/texts";
import { ReadingScreen } from "./ReadingScreen";

export function generateStaticParams() {
  return READING_TEXTS.map((t) => ({ id: t.id }));
}

async function ReadingContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const text = readingTextById(id);
  if (!text) notFound();
  const profile = await requireProfile();
  const i = READING_TEXTS.indexOf(text);
  const nextId = READING_TEXTS.slice(i + 1).find((t) => t.level >= profile.level)?.id ?? null;
  // Sin respuestas correctas ni explicaciones: el servidor las revela al responder.
  const questions = text.questions.map((q, qi) => ({ q: q.q, options: shuffledOptions(text.id, qi, q.options) }));
  return (
    <ReadingScreen
      key={text.id}
      text={{ id: text.id, level: text.level, kind: text.kind, title: text.title, paragraphs: text.paragraphs, glossary: text.glossary }}
      questions={questions}
      nextId={nextId}
      severity={profile.severity}
      maxAttempts={profile.maxAttempts}
      ttsRate={profile.ttsRate}
    />
  );
}

export default function ReadingPage({ params }: PageProps<"/lectura/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReadingContent params={params} />
    </Suspense>
  );
}
