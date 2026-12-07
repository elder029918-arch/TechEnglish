import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { minWordsFor, pickInterview } from "@/lib/interview/questions";
import { completedIds } from "@/lib/progress/completed";
import { InterviewSession } from "./InterviewSession";

async function EntrevistaContent() {
  const profile = await requireProfile();
  const answered = await completedIds(profile.id, "INTERVIEW", "questionId");
  const questions = pickInterview(profile.level, answered, undefined, profile.focus).map(({ id, kind, question, tip }) => ({ id, kind, question, tip }));
  return <InterviewSession general={profile.focus === "GENERAL"} questions={questions} minWords={minWordsFor(profile.level)} severity={profile.severity} ttsRate={profile.ttsRate} />;
}

export default function EntrevistaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EntrevistaContent />
    </Suspense>
  );
}
