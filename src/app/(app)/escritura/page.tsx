import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, Mail, Ticket } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { GenerateButton } from "@/components/GenerateButton";
import { TopicBadge } from "@/components/TopicBadge";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { SEVERITY_LABELS } from "@/lib/coach/persona";
import { inFocus } from "@/lib/focus";
import { generated } from "@/lib/generated/store";
import { levelIndex } from "@/lib/levels";
import { completedIds } from "@/lib/progress/completed";
import { WRITING_TASKS } from "@/lib/writing/tasks";

async function EscrituraContent() {
  const profile = await requireProfile();
  const all = [...WRITING_TASKS.filter((t) => inFocus(t.topic, profile.focus)), ...(await generated(profile.id, "WRITING", profile.focus))];
  const doneAll = await completedIds(profile.id, "WRITING", "taskId");
  const done = new Set(all.filter((t) => doneAll.has(t.id)).map((t) => t.id));
  const mine = levelIndex(profile.level);
  // Primero tu nivel y el siguiente; luego el resto.
  const tasks = [...all].sort((a, b) => Math.abs(levelIndex(a.level) - mine - 0.4) - Math.abs(levelIndex(b.level) - mine - 0.4));

  return (
    <div className="space-y-5">
      <BackHeader href="/practicar" label="Volver a Practicar" title="Escritura" />
      <section className="bg-hero rounded-3xl p-5 text-white shadow-brand">
        <p className="text-sm font-semibold opacity-90">{profile.focus === "GENERAL" ? "Mensajes y correos de la vida diaria" : profile.focus === "IT" ? "Tickets y correos reales de soporte" : "Tickets de soporte y mensajes de la vida diaria"}</p>
        <p className="mt-1 text-lg font-bold leading-snug">Lee el mensaje y responde en inglés.</p>
        <p className="mt-2 text-sm opacity-90">
          Coach en modo <strong>{SEVERITY_LABELS[profile.severity].label}</strong>: reescribes hasta que quede bien. {done.size} de {all.length} completadas.
        </p>
      </section>
      <GenerateButton kind="WRITING" hrefBase="/escritura" label="Crear una tarea nueva con IA" />
      <ul className="space-y-3">
        {tasks.map((t) => {
          const diff = levelIndex(t.level) - mine;
          const Icon = t.kind === "Ticket" ? Ticket : Mail;
          return (
            <li key={t.id}>
              <Link href={`/escritura/${t.id}`} className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{t.title}</span>
                    <TopicBadge topic={t.topic} generated={t.id.startsWith("gen-")} show={profile.focus === "MIXED"} />
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${diff <= 0 ? "bg-ok-soft text-ok-ink" : diff === 1 ? "bg-warn-soft text-warn-ink" : "bg-bad-soft text-bad-ink"}`}>{t.level}</span>
                    {done.has(t.id) && (
                      <span className="flex items-center gap-1 text-xs font-bold text-ok-ink">
                        <CheckCircle2 className="size-4" aria-hidden="true" /> Hecha
                      </span>
                    )}
                  </span>
                  <span className="block text-sm leading-snug text-ink-2">
                    {t.kind} · {t.from} · mín. {t.minWords} palabras
                  </span>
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

export default function EscrituraPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EscrituraContent />
    </Suspense>
  );
}
