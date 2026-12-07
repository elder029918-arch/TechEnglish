import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, FileText, Mail, MessageSquare } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { GenerateButton } from "@/components/GenerateButton";
import { TopicBadge } from "@/components/TopicBadge";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { inFocus } from "@/lib/focus";
import { generated } from "@/lib/generated/store";
import { levelIndex } from "@/lib/levels";
import { completedTexts } from "@/lib/reading/progress";
import { READING_TEXTS } from "@/lib/reading/texts";

const ICON = { "Artículo de ayuda": FileText, Correo: Mail, Chat: MessageSquare } as const;

async function LecturaContent() {
  const profile = await requireProfile();
  const all = [...READING_TEXTS.filter((t) => inFocus(t.topic, profile.focus)), ...(await generated(profile.id, "READING", profile.focus))];
  const done = await completedTexts(profile.id, all);
  const mine = levelIndex(profile.level);
  const texts = [...all].sort((a, b) => Math.abs(levelIndex(a.level) - mine - 0.4) - Math.abs(levelIndex(b.level) - mine - 0.4));
  return (
    <div className="space-y-5">
      <BackHeader href="/practicar" label="Volver a Practicar" title="Lectura" />
      <section className="bg-hero rounded-3xl p-5 text-white shadow-brand">
        <p className="text-sm font-semibold opacity-90">{profile.focus === "GENERAL" ? "Correos, historias y textos de la vida diaria" : profile.focus === "IT" ? "Artículos de ayuda, correos y chats de soporte" : "Textos de soporte TI y de la vida diaria"}</p>
        <p className="mt-1 text-lg font-bold leading-snug">Toca las palabras subrayadas para ver su significado y guardarlas en tus tarjetas.</p>
        <p className="mt-2 text-sm opacity-90">
          {done.size} de {all.length} lecturas completadas.
        </p>
      </section>
      <GenerateButton kind="READING" hrefBase="/lectura" label="Crear una lectura nueva con IA" />
      <ul className="space-y-3">
        {texts.map((t) => {
          const diff = levelIndex(t.level) - mine;
          const Icon = ICON[t.kind];
          return (
            <li key={t.id}>
              <Link href={`/lectura/${t.id}`} className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold" lang="en">{t.title}</span>
                    <TopicBadge topic={t.topic} generated={t.id.startsWith("gen-")} show={profile.focus === "MIXED"} />
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${diff <= 0 ? "bg-ok-soft text-ok-ink" : diff === 1 ? "bg-warn-soft text-warn-ink" : "bg-bad-soft text-bad-ink"}`}>{t.level}</span>
                    {done.has(t.id) && (
                      <span className="flex items-center gap-1 text-xs font-bold text-ok-ink">
                        <CheckCircle2 className="size-4" aria-hidden="true" /> Hecha
                      </span>
                    )}
                  </span>
                  <span className="block text-sm text-ink-2">
                    {t.kind} · {t.glossary.length} palabras clave · {t.questions.length} preguntas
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

export default function LecturaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LecturaContent />
    </Suspense>
  );
}
