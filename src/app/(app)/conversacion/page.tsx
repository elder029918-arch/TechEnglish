import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PhoneIncoming } from "lucide-react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { SCENARIOS } from "@/lib/conversation/scenarios";
import { SEVERITY_LABELS } from "@/lib/coach/persona";

const LEVEL_ORDER = { A2: 0, B1: 1, B2: 2 } as const;

async function ConversacionContent() {
  const profile = await requireProfile();
  const mine = LEVEL_ORDER[profile.level];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/practicar" aria-label="Volver a Practicar" className="grid size-10 place-items-center rounded-2xl bg-card shadow-soft">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
        <h1 className="text-[22px] font-extrabold tracking-tight">Llamadas de soporte</h1>
      </div>

      <section className="bg-hero rounded-3xl p-5 text-white shadow-brand">
        <p className="text-sm font-semibold opacity-90">Tú eres el agente de soporte</p>
        <p className="mt-1 text-lg font-bold leading-snug">Un cliente llama con un problema. Respóndele en inglés hablando o escribiendo.</p>
        <p className="mt-2 text-sm opacity-90">
          Coach en modo <strong>{SEVERITY_LABELS[profile.severity].label}</strong>: si te equivocas, repites la frase hasta decirla bien.
        </p>
      </section>

      <ul className="space-y-3">
        {SCENARIOS.map((s) => {
          const diff = LEVEL_ORDER[s.level] - mine;
          return (
            <li key={s.id}>
              <Link
                href={`/conversacion/${s.id}`}
                className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                  <PhoneIncoming className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-bold">{s.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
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
