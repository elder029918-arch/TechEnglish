"use client";

import { MoveOnButton } from "@/components/coach/MoveOnButton";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Loader2, Send, Volume2 } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { GenerateButton } from "@/components/GenerateButton";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { TextFeedbackCard, type TextResult } from "@/components/coach/TextFeedbackCard";
import type { Severity } from "@/lib/coach/persona";
import { wordCount } from "@/lib/coach/textFeedback";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { speak, speakSequence, stopSpeaking } from "@/lib/speech";
import type { WritingTask } from "@/lib/writing/tasks";

interface Props {
  task: WritingTask;
  nextId: string | null;
  severity: Severity;
  ttsRate: number;
}

export function WritingScreen({ task, nextId, severity, ttsRate }: Props) {
  useStudyTimer("WRITING");
  const [coachVoice] = useCoachVoice();
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [attempt, setAttempt] = useState(1);
  const [feedback, setFeedback] = useState<TextResult | null>(null);
  const [canReveal, setCanReveal] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [showPhrases, setShowPhrases] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const words = wordCount(text);
  const done = (feedback?.acceptable ?? false) || skipped;

  useEffect(() => () => void stopSpeaking(), []);

  async function submit() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/writing/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, text, attemptNo: attempt }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo corregir. Inténtalo de nuevo.");
      const fb = data.feedback as TextResult;
      setFeedback(fb);
      setSubmitted(text);
      setCanReveal(Boolean(data.canReveal));
      setCanSkip(Boolean(data.canMoveOn));
      if (fb.acceptable) {
        if (coachVoice) void speakSequence([{ text: fb.scold, lang: "es" }]);
      } else {
        setAttempt((a) => a + 1);
        if (coachVoice) void speakSequence([{ text: fb.scold, lang: "es" }, { text: "Corrige tu texto y envíalo otra vez.", lang: "es" }]);
        setTimeout(() => areaRef.current?.focus(), 0);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo corregir.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <BackHeader href="/escritura" label="Volver a Escritura" title={task.title}>
        <CoachVoiceToggle />
      </BackHeader>

      <article aria-label="Mensaje del cliente" className="sheet space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink-2">
            {task.kind} · de {task.from} · {task.level}
          </p>
          <button type="button" onClick={() => void speak(task.message, ttsRate)} className="flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4">
            <Volume2 className="size-4" aria-hidden="true" /> Escuchar
          </button>
        </div>
        <p className="text-lg leading-relaxed" lang="en">
          {task.message}
        </p>
      </article>

      <section className="note-ink p-4">
        <h2 className="hand text-xl">Tu tarea</h2>
        <p className="mt-1">{task.instruction}</p>
        <button type="button" onClick={() => setShowPhrases(!showPhrases)} aria-expanded={showPhrases} className="mt-2 flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4">
          <BookOpen className="size-4" aria-hidden="true" /> {showPhrases ? "Ocultar frases útiles" : "Ver frases útiles"}
        </button>
        {showPhrases && (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm" lang="en">
            {task.phrases.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </section>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="space-y-2"
      >
        <label htmlFor="respuesta-escrita" className="text-sm font-bold">
          Tu respuesta en inglés
        </label>
        <textarea
          id="respuesta-escrita"
          ref={areaRef}
          value={text}
          readOnly={done}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          lang="en"
          spellCheck={false}
          className={`field text-base leading-relaxed ${feedback && !done ? "!border-bad" : done ? "!border-ok" : ""}`}
          aria-describedby="contador-palabras"
        />
        <div className="flex items-center justify-between text-sm">
          <span id="contador-palabras" className={words >= task.minWords ? "font-semibold text-ok-ink" : "text-ink-2"}>
            {words} / {task.minWords} palabras
          </span>
          {attempt > 1 && !done && <span className="text-ink-2">Intento {attempt}</span>}
        </div>
        {!done && (
          <button type="submit" disabled={!text.trim() || loading} className="btn-primary w-full">
            {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
            {loading ? "Corrigiendo…" : attempt > 1 ? "Enviar corrección" : "Corregir"}
          </button>
        )}
      </form>

      <div aria-live="polite" className="space-y-3">
        {error && (
          <p role="alert" className="note-bad p-3 font-semibold">
            {error}
          </p>
        )}
        {feedback && <TextFeedbackCard text={submitted} feedback={feedback} severity={severity} showModel={done || canReveal} />}
        {feedback && !done && canSkip && <MoveOnButton attempts={attempt - 1} onClick={() => { setSkipped(true); void stopSpeaking(); }} />}
        {feedback && !done && canReveal && <p className="text-sm text-ink-2">Ya ves la respuesta modelo: úsala para corregir tu texto, pero escríbelo tú.</p>}
        {done && (
          <div className="flex gap-2">
            <Link href="/escritura" className="sheet flex-1 px-4 py-3 text-center font-bold">
              Ver tareas
            </Link>
            {nextId && (
              <Link href={`/escritura/${nextId}`} className="btn-primary flex-1 px-4 py-3 text-center">
                Siguiente tarea
              </Link>
            )}
          </div>
        )}
        {done && <GenerateButton kind="WRITING" hrefBase="/escritura" label="Crear otra tarea con IA" />}
      </div>
    </div>
  );
}
