"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookmarkPlus, CheckCircle2, PartyPopper, Square, Volume2, X } from "lucide-react";
import { addCard } from "@/app/(app)/vocabulario/actions";
import { BackHeader } from "@/components/BackHeader";
import { GenerateButton } from "@/components/GenerateButton";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { ScoldBanner } from "@/components/coach/ScoldBanner";
import { praise, readingScold, shouldRevealAnswer, type Severity } from "@/lib/coach/persona";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { markGlossary } from "@/lib/reading/texts";
import { speak, speakSequence, stopSpeaking } from "@/lib/speech";

interface Props {
  text: { id: string; level: string; kind: string; title: string; paragraphs: string[]; glossary: { term: string; es: string }[] };
  questions: { q: string; options: { label: string; value: number }[] }[];
  nextId: string | null;
  severity: Severity;
  maxAttempts: number;
  ttsRate: number;
}

interface QState {
  choice: number | null;
  attempts: number;
  wrong: number[];
  correct: boolean;
  explain: string | null;
  message: string | null;
}

const empty: QState = { choice: null, attempts: 0, wrong: [], correct: false, explain: null, message: null };

export function ReadingScreen({ text, questions, nextId, severity, maxAttempts, ttsRate }: Props) {
  useStudyTimer("READING");
  const [coachVoice] = useCoachVoice();
  const [selected, setSelected] = useState<{ term: string; es: string; sentence: string } | null>(null);
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [reading, setReading] = useState(false);
  const [qs, setQs] = useState<QState[]>(() => questions.map(() => empty));
  const [error, setError] = useState<string | null>(null);
  const terms = text.glossary.map((g) => g.term);
  const allDone = qs.every((q) => q.correct);
  const firstTry = qs.filter((q) => q.correct && q.attempts === 1).length;

  useEffect(() => () => void stopSpeaking(), []);

  function sentenceWith(term: string): string {
    const all = text.paragraphs.join(" ").split(/(?<=[.!?])\s+/);
    return all.find((s) => s.toLowerCase().includes(term.toLowerCase())) ?? term;
  }

  async function readAloud() {
    if (reading) {
      setReading(false);
      await stopSpeaking();
      return;
    }
    setReading(true);
    await speakSequence(text.paragraphs.map((p) => ({ text: p, lang: "en" as const, rate: ttsRate })));
    setReading(false);
  }

  async function saveCard(term: string, es: string, sentence: string) {
    const fd = new FormData();
    fd.set("term", term);
    fd.set("meaningEs", es);
    fd.set("example", sentence.slice(0, 200));
    fd.set("category", "Lectura");
    const r = await addCard({}, fd);
    setSaved((s) => ({ ...s, [term]: r.ok ? "Guardada en tus tarjetas" : (r.error ?? "No se pudo guardar") }));
  }

  function update(i: number, patch: Partial<QState>) {
    setQs((all) => all.map((q, k) => (k === i ? { ...q, ...patch } : q)));
  }

  async function check(i: number) {
    const st = qs[i];
    if (st.choice === null || st.correct) return;
    const attemptNo = st.attempts + 1;
    setError(null);
    try {
      const res = await fetch("/api/reading/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textId: text.id, q: i, choice: st.choice, attemptNo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo revisar.");
      if (data.correct) {
        const msg = praise(attemptNo);
        update(i, { attempts: attemptNo, correct: true, explain: data.explain, message: msg });
        if (coachVoice) void speakSequence([{ text: msg, lang: "es" }]);
      } else {
        const msg = readingScold(severity, attemptNo);
        update(i, { attempts: attemptNo, wrong: [...st.wrong, st.choice], choice: null, message: msg });
        if (coachVoice) void speakSequence([{ text: msg, lang: "es" }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo revisar.");
    }
  }

  return (
    <div className="space-y-5">
      <BackHeader href="/lectura" label="Volver a Lectura" title="Lectura">
        <CoachVoiceToggle />
      </BackHeader>

      <article aria-labelledby="titulo-lectura" className="sheet space-y-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink-2">
            {text.kind} · {text.level}
          </p>
          <button type="button" onClick={readAloud} aria-pressed={reading} className="flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4">
            {reading ? <Square className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
            {reading ? "Detener" : "Escuchar el texto"}
          </button>
        </div>
        <h2 id="titulo-lectura" className="display-title text-[30px]" lang="en">
          {text.title}
        </h2>
        <div className="space-y-3 text-lg leading-relaxed" lang="en">
          {text.paragraphs.map((p, pi) => (
            <p key={pi}>
              {markGlossary(p, terms).map((part, k) =>
                part.term ? (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      const g = text.glossary.find((x) => x.term === part.term)!;
                      setSelected({ term: g.term, es: g.es, sentence: sentenceWith(g.term) });
                    }}
                    className="highlighter rounded-sm font-bold underline decoration-dotted decoration-2 underline-offset-4"
                    aria-label={`${part.text}: ver significado`}
                  >
                    {part.text}
                  </button>
                ) : (
                  <span key={k}>{part.text}</span>
                ),
              )}
            </p>
          ))}
        </div>
      </article>

      {selected && (
        <aside aria-label="Glosario" className="animate-pop sheet sticky bottom-[4.75rem] z-10 space-y-2 p-4 shadow-[3px_4px_0_rgb(20_33_61/0.25)] md:bottom-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="display-title text-[30px]" lang="en">
                {selected.term}
              </p>
              <p className="text-lg">{selected.es}</p>
            </div>
            <button type="button" onClick={() => setSelected(null)} aria-label="Cerrar glosario" className="btn-icon">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void speak(selected.term, ttsRate)} className="btn-secondary !px-3 !text-sm">
              <Volume2 className="size-4" aria-hidden="true" /> Escuchar
            </button>
            <button
              type="button"
              disabled={Boolean(saved[selected.term])}
              onClick={() => void saveCard(selected.term, selected.es, selected.sentence)}
              className="btn-primary !px-3 !text-lg"
            >
              <BookmarkPlus className="size-4" aria-hidden="true" /> Guardar en tarjetas
            </button>
          </div>
          {saved[selected.term] && (
            <p role="status" className="text-sm font-semibold text-ok-ink">
              {saved[selected.term]}
            </p>
          )}
        </aside>
      )}

      <section aria-labelledby="preguntas" className="space-y-4">
        <h2 id="preguntas" className="display-title text-[26px]">
          Comprensión
        </h2>
        {questions.map((q, i) => {
          const st = qs[i];
          const revealed = !st.correct && shouldRevealAnswer(st.attempts, maxAttempts);
          return (
            <fieldset key={i} className="sheet space-y-3 p-4">
              <legend className="sr-only">Pregunta {i + 1}</legend>
              <p className="font-bold" lang="en">
                {i + 1}. {q.q}
              </p>
              <div className="space-y-2">
                {q.options.map((o) => {
                  const isWrong = st.wrong.includes(o.value);
                  const isRight = st.correct && st.choice === o.value;
                  return (
                    <label
                      key={o.value}
                      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-hand-sm border-2 px-3 py-2.5 ${isRight ? "border-ok bg-ok-soft" : isWrong ? "border-bad bg-bad-soft line-through opacity-70" : st.choice === o.value ? "border-line bg-warn-soft" : "border-dashed border-rule"}`}
                    >
                      <input
                        type="radio"
                        name={`q${i}`}
                        value={o.value}
                        checked={st.choice === o.value}
                        disabled={st.correct || isWrong}
                        onChange={() => update(i, { choice: o.value })}
                        className="size-5 accent-[#14213d]"
                      />
                      <span lang="en">{o.label}</span>
                    </label>
                  );
                })}
              </div>
              {!st.correct && (
                <button type="button" disabled={st.choice === null} onClick={() => void check(i)} className="btn-primary w-full">
                  Comprobar
                </button>
              )}
              <div aria-live="polite" className="space-y-2">
                {st.message && <ScoldBanner ok={st.correct} message={st.message} severity={severity} />}
                {st.correct && st.explain && <p className="text-sm text-ink-2">{st.explain}</p>}
                {revealed && <p className="text-sm font-semibold">Pista: busca en el texto la frase que responde a la pregunta; quedan {q.options.length - st.wrong.length} opciones.</p>}
              </div>
            </fieldset>
          );
        })}
      </section>

      {error && (
        <p role="alert" className="note-bad p-3 font-semibold">
          {error}
        </p>
      )}

      {allDone && (
        <section className="sheet animate-pop space-y-3 p-6 text-center">
          <PartyPopper className="mx-auto size-12 text-pitch" aria-hidden="true" />
          <h2 className="display-title text-[30px]">¡Lectura completada!</h2>
          <p className="flex items-center justify-center gap-1 text-ink-2">
            <CheckCircle2 className="size-4 text-ok" aria-hidden="true" /> {firstTry} de {questions.length} a la primera.
          </p>
          <div className="flex gap-2">
            <Link href="/lectura" className="btn-secondary flex-1">
              Ver lecturas
            </Link>
            {nextId && (
              <Link href={`/lectura/${nextId}`} className="btn-primary flex-1">
                Siguiente lectura
              </Link>
            )}
          </div>
          <GenerateButton kind="READING" hrefBase="/lectura" label="Crear otra lectura con IA" />
        </section>
      )}
    </div>
  );
}
