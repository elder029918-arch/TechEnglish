"use client";

import { MoveOnButton } from "@/components/coach/MoveOnButton";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Lightbulb, Loader2, Mic, PartyPopper, Send, Square, Volume2 } from "lucide-react";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { TextFeedbackCard, type TextResult } from "@/components/coach/TextFeedbackCard";
import type { Severity } from "@/lib/coach/persona";
import { wordCount } from "@/lib/coach/textFeedback";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { canRecognize, listen, speak, speakSequence, SpeechError, stopSpeaking, type Listening } from "@/lib/speech";

interface Question {
  id: string;
  kind: string;
  question: string;
  tip: string;
}

interface Props {
  questions: Question[];
  minWords: number;
  severity: Severity;
  ttsRate: number;
  general?: boolean;
}

const noopSubscribe = () => () => {};

export function InterviewSession({ questions, minWords, severity, ttsRate, general = false }: Props) {
  useStudyTimer("INTERVIEW");
  const router = useRouter();
  const [coachVoice] = useCoachVoice();
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => false);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [inputMode, setInputMode] = useState<"voice" | "text">("text");
  const [attempt, setAttempt] = useState(1);
  const [feedback, setFeedback] = useState<TextResult | null>(null);
  const [canReveal, setCanReveal] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{ attempts: number }[]>([]);
  const rec = useRef<Listening | null>(null);
  const q = questions[index];
  const passed = feedback?.acceptable ?? false;

  useEffect(() => () => void stopSpeaking(), []);

  function ask(i: number) {
    const next = questions[i];
    if (next) void speak(next.question, ttsRate);
  }

  async function dictate() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    setError(null);
    await stopSpeaking();
    setListening(true);
    const before = text.trim();
    const l = listen((partial) => setText(before ? `${before} ${partial}` : partial));
    rec.current = l;
    try {
      const said = await l.result;
      if (said) {
        setText(before ? `${before} ${said}` : said);
        setInputMode("voice");
      }
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono.");
    } finally {
      setListening(false);
      rec.current = null;
    }
  }

  async function submit() {
    if (!text.trim() || loading || !q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: q.id, text, attemptNo: attempt, inputMode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo evaluar. Inténtalo de nuevo.");
      const fb = data.feedback as TextResult;
      setFeedback(fb);
      setSubmitted(text);
      setCanReveal(Boolean(data.canReveal));
      setCanSkip(Boolean(data.canMoveOn));
      if (fb.acceptable) {
        setResults((r) => [...r, { attempts: attempt }]);
        if (coachVoice) void speakSequence([{ text: fb.scold, lang: "es" }]);
      } else {
        setAttempt((a) => a + 1);
        if (coachVoice) void speakSequence([{ text: fb.scold, lang: "es" }, { text: "Responde otra vez, corrigiendo los errores.", lang: "es" }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo evaluar.");
    } finally {
      setLoading(false);
    }
  }

  function next() {
    const i = index + 1;
    setIndex(i);
    setText("");
    setSubmitted("");
    setInputMode("text");
    setAttempt(1);
    setFeedback(null);
    setCanReveal(false);
    setCanSkip(false);
    setShowTip(false);
    setError(null);
    ask(i);
  }

  const header = (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 className="display-title text-[36px]">Entrevista</h1>
        <p className="text-sm text-ink-2">{general ? "Simulacro de entrevista de trabajo" : "Simulacro para soporte TI bilingüe"} · respuestas de mínimo {minWords} palabras</p>
      </div>
      <CoachVoiceToggle />
    </div>
  );

  if (!started) {
    return (
      <div className="space-y-5">
        {header}
        <section className="sheet space-y-3 p-5">
          <Briefcase className="size-10 text-pitch" aria-hidden="true" />
          <p className="text-lg font-bold leading-snug">
            Una reclutadora te hará {questions.length} preguntas en inglés, como en una entrevista real.
          </p>
          <p className="text-sm text-ink-2">Responde hablando o escribiendo. Si tu respuesta tiene errores, el coach te regaña y la repites hasta que quede bien. También te dice si convencerías al entrevistador.</p>
          <button
            type="button"
            onClick={() => {
              setStarted(true);
              ask(0);
            }}
            className="btn-primary w-full"
          >
            Empezar entrevista
          </button>
        </section>
      </div>
    );
  }

  if (!q) {
    const first = results.filter((r) => r.attempts === 1).length;
    return (
      <div className="space-y-5">
        {header}
        <section className="sheet animate-pop space-y-3 p-6 text-center">
          <PartyPopper className="mx-auto size-12 text-pitch" aria-hidden="true" />
          <h2 className="display-title text-[30px]">¡Entrevista terminada!</h2>
          <p className="text-ink-2">
            Respondiste {results.length} preguntas · {first} sin errores a la primera.
          </p>
          <p className="text-ink-2">Repite el simulacro: las preguntas que ya respondiste bien se cambian por otras nuevas.</p>
          <button
            type="button"
            onClick={() => {
              setStarted(false);
              setIndex(0);
              setResults([]);
              router.refresh();
            }}
            className="btn-primary px-5"
          >
            Otra entrevista
          </button>
        </section>
      </div>
    );
  }

  const words = wordCount(text);

  return (
    <div className="space-y-5">
      {header}
      <p className="text-sm font-semibold text-ink-2">
        Pregunta {index + 1} de {questions.length} · {q.kind}
      </p>

      <article key={q.id} aria-label="Pregunta del entrevistador" className="sheet animate-pop space-y-3 p-5">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[4px_10px_5px_9px] border-2 border-dashed border-rule text-xl">
            👩‍💼
          </span>
          <p className="text-xl font-bold leading-snug" lang="en">
            {q.question}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void speak(q.question, ttsRate)} className="flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4">
            <Volume2 className="size-4" aria-hidden="true" /> Repetir pregunta
          </button>
          <button type="button" onClick={() => setShowTip(!showTip)} aria-expanded={showTip} className="flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4">
            <Lightbulb className="size-4" aria-hidden="true" /> {showTip ? "Ocultar pista" : "¿Qué esperan oír?"}
          </button>
        </div>
        {showTip && <p className="note-warn p-3 text-sm">{q.tip}</p>}
      </article>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="space-y-2"
      >
        <label htmlFor="respuesta-entrevista" className="text-sm font-bold">
          Tu respuesta en inglés
        </label>
        <div className="flex gap-2">
          <textarea
            id="respuesta-entrevista"
            value={text}
            readOnly={passed}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            lang="en"
            className={`field min-w-0 flex-1 leading-relaxed ${feedback && !passed ? "!border-bad" : passed ? "!border-ok" : ""}`}
          />
          {voiceOk && !passed && (
            <button type="button" onClick={dictate} aria-pressed={listening} aria-label={listening ? "Detener" : "Responder hablando"} className={`grid size-14 shrink-0 place-items-center self-start rounded-hand-sm border-2 border-line ${listening ? "animate-pulse bg-[#d7262c] text-white" : "bg-yellow text-[#14213d]"}`}>
              {listening ? <Square className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
            </button>
          )}
        </div>
        <p className={`text-sm ${words >= minWords ? "font-semibold text-ok-ink" : "text-ink-2"}`}>
          {words} / {minWords} palabras
        </p>
        {!passed && (
          <button type="submit" disabled={!text.trim() || loading} className="btn-primary w-full">
            {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
            {loading ? "Evaluando…" : attempt > 1 ? "Enviar de nuevo" : "Enviar respuesta"}
          </button>
        )}
      </form>

      <div aria-live="polite" className="space-y-3">
        {error && (
          <p role="alert" className="note-bad p-3 font-semibold">
            {error}
          </p>
        )}
        {feedback && <TextFeedbackCard text={submitted} feedback={feedback} severity={severity} showModel={passed || canReveal} />}
        {feedback && !passed && canSkip && (
          <MoveOnButton
            attempts={attempt - 1}
            onClick={() => {
              setResults((r) => [...r, { attempts: attempt - 1 }]);
              void stopSpeaking();
              next();
            }}
          />
        )}
        {passed && (
          <button type="button" onClick={next} autoFocus className="btn-primary w-full">
            {index + 1 < questions.length ? "Siguiente pregunta" : "Terminar entrevista"}
          </button>
        )}
      </div>
    </div>
  );
}
