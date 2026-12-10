import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PhoneIncoming } from "lucide-react";
import { GenerateButton } from "@/components/GenerateButton";
import { PageSkeleton } from "@/components/PageSkeleton";
import { TopicBadge } from "@/components/TopicBadge";
import { requireProfile } from "@/lib/auth/user";
import { SCENARIOS } from "@/lib/conversation/scenarios";
import { SEVERITY_LABELS } from "@/lib/coach/persona";
import { isYouth } from "@/lib/beginner/profile";
import { inFocus } from "@/lib/focus";
import { generated } from "@/lib/generated/store";
import { levelIndex } from "@/lib/levels";


async function ConversacionContent() {
  const profile = await requireProfile();
  const mine = levelIndex(profile.level);
  // Los jóvenes solo ven situaciones de la vida diaria y la escuela.
  const youth = isYouth(profile.birthYear, new Date());
  const focus = youth ? "GENERAL" : profile.focus;
  const scenarios = [...SCENARIOS.filter((s) => inFocus(s.topic, focus)), ...(await generated(profile.id, "SCENARIO", focus))];
  const general = focus === "GENERAL";

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/practicar" aria-label="Volver a Practicar" className="btn-icon">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
        <h1 className="display-title text-[30px]">{general ? "Conversaciones" : profile.focus === "IT" ? "Llamadas de soporte" : "Llamadas y conversaciones"}</h1>
      </div>

      <section className="rule-b pb-4">
        <p className="text-sm font-bold text-ink-2">{general ? "Situaciones de la vida diaria" : profile.focus === "IT" ? "Tú eres el agente de soporte" : "Soporte TI y vida diaria"}</p>
        <p className="mt-1 text-lg font-bold leading-snug">
          {general ? "Hotel, restaurante, médico, tiendas… Habla en inglés hablando o escribiendo." : profile.focus === "IT" ? "Un cliente llama con un problema. Respóndele en inglés hablando o escribiendo." : "Un cliente llama con un problema o vives una situación diaria. Responde en inglés hablando o escribiendo."}
        </p>
        <p className="mt-2 text-sm text-ink-2">
          Coach en modo <strong>{SEVERITY_LABELS[profile.severity].label}</strong>: si te equivocas, repites la frase hasta decirla bien.
        </p>
      </section>

      <GenerateButton kind="SCENARIO" hrefBase="/conversacion" label="Crear una conversación nueva con IA" />
      <ul className="space-y-3">
        {scenarios.map((s) => {
          const diff = levelIndex(s.level) - mine;
          return (
            <li key={s.id}>
              <Link
                href={`/conversacion/${s.id}`}
                className="sheet flex items-center gap-4 p-4 transition-transform active:scale-[0.98]"
              >
                <span className="note-ink grid size-12 shrink-0 place-items-center">
                  <PhoneIncoming className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{s.title}</span>
                    <TopicBadge topic={s.topic} generated={s.id.startsWith("gen-")} show={profile.focus === "MIXED"} />
                    <span
                      className={`tag ${
                        diff <= 0 ? "bg-ok-soft text-ok-ink" : diff === 1 ? "bg-warn-soft text-warn-ink" : "bg-bad-soft text-bad-ink"
                      }`}
                    >
                      {s.level}
                    </span>
                  </span>
                  <span className="block text-sm leading-snug text-ink-2">{s.summary}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-ink-2" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ConversacionPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ConversacionContent />
    </Suspense>
  );
}
