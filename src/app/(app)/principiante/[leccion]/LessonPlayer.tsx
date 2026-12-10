"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { LearnCards } from "@/components/beginner/LearnCards";
import { LessonResult, type SaveSummary } from "@/components/beginner/LessonResult";
import { FillBlank } from "@/components/beginner/FillBlank";
import { ListenType } from "@/components/beginner/ListenType";
import { MatchPairs } from "@/components/beginner/MatchPairs";
import { OrderWords } from "@/components/beginner/OrderWords";
import { PickPicture } from "@/components/beginner/PickPicture";
import { PickWord } from "@/components/beginner/PickWord";
import { SpeakExercise } from "@/components/beginner/SpeakExercise";
import { BackHeader } from "@/components/BackHeader";
import { RedPenText } from "@/components/coach/RedPen";
import type { Exercise, Lesson } from "@/lib/beginner/curriculum/types";
import { advanceQueue, checkAnswer, playableExercises, skipExercise, startQueue, type Answer, type QueueState } from "@/lib/beginner/player";
import type { Result } from "@/lib/beginner/progress";
import { YOUTH_PRAISE, YOUTH_RETRY, youthPhrase } from "@/lib/coach/persona";
import { clearProgress, useResume } from "@/lib/hooks/useResume";
import { canRecognize, stopSpeaking } from "@/lib/speech";

type Phase = "learn" | "play" | "saving" | "result";

interface Saved {
  queue: QueueState;
  results: Result[];
  activeMs: number;
}

const noopSubscribe = () => () => {};
/** La hora, fuera del componente: solo se lee desde los manejadores de eventos. */
const nowMs = () => Date.now();
/** Si alguien se va a tomar un café a mitad de lección, no se cuenta todo ese tiempo. */
const MAX_GAP_MS = 120_000;

/** Texto de la respuesta correcta para mostrar cuando se falla. */
function correctText(ex: Exercise): string {
  switch (ex.type) {
    case "pick_picture":
    case "pick_word":
      return ex.options[ex.answer];
    case "fill_blank":
      return ex.sentence.replace("___", ex.options[ex.answer]);
    case "order_words":
      return ex.answers[0];
    case "match_pairs":
      return ex.pairs.map(([a, b]) => `${a} = ${b}`).join(" · ");
    case "listen_type":
      return ex.answer;
    case "speak":
      return ex.text;
  }
}

/** Lo que dijo o armó la persona, si es una frase que se puede marcar con bolígrafo rojo. */
function saidText(ex: Exercise, a: Answer): string | null {
  if (ex.type === "order_words" && a.kind === "text") return a.value;
  if (ex.type === "listen_type" && a.kind === "text") return a.value.trim();
  if (ex.type === "speak" && a.kind === "spoken") return a.transcript;
  if (ex.type === "fill_blank" && a.kind === "choice") return ex.sentence.replace("___", ex.options[a.index] ?? "");
  return null;
}

export function LessonPlayer({ lesson, ttsRate }: { lesson: Lesson; ttsRate: number }) {
  const router = useRouter();
  const canSpeak = useSyncExternalStore(noopSubscribe, canRecognize, () => false);
  const key = `principiante:${lesson.id}`;

  const [phase, setPhase] = useState<Phase>(lesson.learn.length ? "learn" : "play");
  const [cardIdx, setCardIdx] = useState(0);
  const [queue, setQueue] = useState<QueueState>(() => startQueue(lesson.exercises));
  const [results, setResults] = useState<Result[]>([]);
  const [activeMs, setActiveMs] = useState(0);
  const lastAt = useRef(0);
  const [draft, setDraft] = useState<Answer | null>(null);
  const [checked, setChecked] = useState<{ correct: boolean; answer: Answer } | null>(null);
  const [summary, setSummary] = useState<SaveSummary | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const pending = useRef<{ results: Result[]; minutes: number } | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  // Sin micrófono no hay ejercicios `speak`.
  const playable = new Set(playableExercises(lesson, canSpeak).map((e) => e.id));
  const remaining = queue.queue.filter((id) => playable.has(id));
  const current = lesson.exercises.find((e) => e.id === remaining[0]) ?? null;
  const total = playable.size;
  const pct = total ? Math.round(((total - new Set(remaining).size) / total) * 100) : 0;

  // Si se sale a mitad, se guarda el avance (24 h), igual que los exámenes.
  useResume<Saved>(key, phase === "play" ? { queue, results, activeMs } : null, (saved) => {
    const valid = new Set(lesson.exercises.map((e) => e.id));
    if (!saved.queue.queue.every((id) => valid.has(id))) return;
    setQueue(saved.queue);
    setResults(saved.results);
    setActiveMs(saved.activeMs);
    setPhase("play");
  });

  useEffect(() => () => void stopSpeaking(), []);

  // El foco pasa al ejercicio nuevo para quien usa teclado o lector de pantalla.
  const currentId = current?.id;
  useEffect(() => {
    if (phase !== "play") return;
    const t = setTimeout(() => headingRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [phase, currentId, queue.attempts]);

  /** Suma el tiempo activo desde la última acción. */
  function tick(): number {
    const now = nowMs();
    const gap = lastAt.current ? Math.min(now - lastAt.current, MAX_GAP_MS) : 0;
    lastAt.current = now;
    const next = activeMs + gap;
    setActiveMs(next);
    return next;
  }

  function startPlay() {
    lastAt.current = nowMs();
    void stopSpeaking();
    setPhase("play");
  }

  async function send(payload: { results: Result[]; minutes: number }) {
    setPhase("saving");
    setSaveError(null);
    pending.current = payload;
    try {
      const res = await fetch("/api/principiante/leccion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "No se pudo guardar.");
      clearProgress(key);
      setSummary(data as SaveSummary);
      setPhase("result");
      router.refresh();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "No se pudo guardar. Revisa tu conexión.");
      setPhase("saving");
    }
  }

  function finish(finalResults: Result[], ms: number) {
    clearProgress(key);
    void send({ results: finalResults, minutes: Math.min(60, Math.max(1, Math.round(ms / 60_000))) });
  }

  function check() {
    if (!current || !draft || checked) return;
    tick();
    setChecked({ correct: checkAnswer(current, draft), answer: draft });
  }

  function proceed() {
    if (!current || !checked) return;
    const ms = tick();
    const attemptNo = (queue.attempts[current.id] ?? 0) + 1;
    const nextResults = [...results, { exerciseId: current.id, correct: checked.correct, attemptNo }];
    const nextQueue = advanceQueue(queue, current.id, checked.correct, lesson.isTest);
    setChecked(null);
    setDraft(null);
    setResults(nextResults);
    setQueue(nextQueue);
    if (nextQueue.queue.filter((id) => playable.has(id)).length === 0) finish(nextResults, ms);
  }

  function skipSpeak() {
    if (!current) return;
    const ms = tick();
    const nextQueue = skipExercise(queue, current.id);
    setChecked(null);
    setDraft(null);
    setQueue(nextQueue);
    if (nextQueue.queue.filter((id) => playable.has(id)).length === 0) finish(results, ms);
  }

  function restart() {
    clearProgress(key);
    setQueue(startQueue(lesson.exercises));
    setResults([]);
    setActiveMs(0);
    setDraft(null);
    setChecked(null);
    setSummary(null);
    lastAt.current = nowMs();
    setPhase("play");
  }

  const header = <BackHeader href="/principiante" label="Volver al camino" title={lesson.title} />;

  if (phase === "result" && summary) {
    return (
      <div className="space-y-5">
        {header}
        <LessonResult lesson={lesson} summary={summary} onRetry={restart} />
      </div>
    );
  }

  if (phase === "saving") {
    return (
      <div className="space-y-5">
        {header}
        <div role="status" className="sheet space-y-3 p-5 text-center">
          {saveError ? (
            <>
              <p role="alert" className="note-bad p-3">
                {saveError}
              </p>
              <button type="button" onClick={() => pending.current && void send(pending.current)} className="btn-primary">
                Intentar guardar otra vez
              </button>
            </>
          ) : (
            <p className="hand text-[22px]">Guardando tu avance…</p>
          )}
        </div>
      </div>
    );
  }

  if (phase === "learn") {
    const card = lesson.learn[cardIdx];
    const last = cardIdx === lesson.learn.length - 1;
    return (
      <div className="space-y-5">
        {header}
        <LearnCards card={card} index={cardIdx} total={lesson.learn.length} ttsRate={ttsRate} />
        <div className="flex gap-2">
          {cardIdx > 0 && (
            <button type="button" onClick={() => setCardIdx(cardIdx - 1)} className="btn-secondary">
              Anterior
            </button>
          )}
          <button type="button" onClick={() => (last ? startPlay() : setCardIdx(cardIdx + 1))} className="btn-primary flex-1">
            {last ? "Empezar los ejercicios" : "Siguiente tarjeta"}
          </button>
        </div>
      </div>
    );
  }

  if (!current) {
    // Todos los ejercicios posibles ya están hechos (p. ej. al recargar justo al terminar).
    return (
      <div className="space-y-5">
        {header}
        <button type="button" onClick={() => finish(results, activeMs)} className="btn-primary w-full">
          Terminar
        </button>
      </div>
    );
  }

  const exKey = `${current.id}-${queue.attempts[current.id] ?? 0}`;
  const locked = checked !== null;
  const choiceValue = draft?.kind === "choice" ? draft.index : null;
  const setChoice = (i: number) => setDraft({ kind: "choice", index: i });
  const said = checked && !checked.correct ? saidText(current, checked.answer) : null;
  const retry = lesson.isTest ? "" : " Lo repetimos al final.";

  return (
    <div className="space-y-5">
      {header}
      <div role="progressbar" aria-label="Avance de la lección" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="bar-track h-4">
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
        className="space-y-5"
      >
        <section data-testid="ejercicio" aria-labelledby="ejercicio-titulo" className="sheet space-y-4 p-4">
          <div ref={headingRef} tabIndex={-1} className="outline-none">
            <h2 id="ejercicio-titulo" className="sr-only">
              Ejercicio {Math.min(total, total - new Set(remaining).size + 1)} de {total}
            </h2>
          </div>
          {current.type === "pick_picture" && <PickPicture key={exKey} ex={current} value={choiceValue} onChange={setChoice} locked={locked} ttsRate={ttsRate} />}
          {current.type === "pick_word" && <PickWord key={exKey} ex={current} value={choiceValue} onChange={setChoice} locked={locked} ttsRate={ttsRate} />}
          {current.type === "fill_blank" && <FillBlank key={exKey} ex={current} value={choiceValue} onChange={setChoice} locked={locked} />}
          {current.type === "order_words" && <OrderWords key={exKey} ex={current} onChange={(t) => setDraft(t === null ? null : { kind: "text", value: t })} locked={locked} ttsRate={ttsRate} />}
          {current.type === "match_pairs" && <MatchPairs key={exKey} ex={current} onChange={(p) => setDraft(p === null ? null : { kind: "pairs", matched: p })} locked={locked} />}
          {current.type === "listen_type" && <ListenType key={exKey} ex={current} value={draft?.kind === "text" ? draft.value : ""} onChange={(v) => setDraft(v.trim() ? { kind: "text", value: v } : null)} locked={locked} ttsRate={ttsRate} />}
          {current.type === "speak" && <SpeakExercise key={exKey} ex={current} onChange={(t) => setDraft(t === null ? null : { kind: "spoken", transcript: t })} onSkip={skipSpeak} locked={locked} ttsRate={ttsRate} />}
        </section>

        <div aria-live="polite" className="space-y-3">
          {checked?.correct && (
            <div className="note-ok space-y-1 p-3">
              <p className="font-bold">¡Bien!</p>
              <p className="hand text-[22px]">{youthPhrase(YOUTH_PRAISE, results.length)}</p>
            </div>
          )}
          {checked && !checked.correct && (
            <div className="note-bad space-y-2 p-3">
              <p className="font-bold">Esta no era.{retry}</p>
              {said && said.trim() ? (
                <div lang="en" className="sheet px-3 pt-6 pb-2 text-[20px]">
                  <RedPenText said={said} corrected={correctText(current)} />
                </div>
              ) : (
                <p>
                  Respuesta correcta: <strong lang={current.type === "pick_word" && current.promptLang === "en" ? "es" : "en"}>{correctText(current)}</strong>
                </p>
              )}
              <p>{current.explainEs}</p>
              <p className="hand text-[22px]">{youthPhrase(YOUTH_RETRY, results.length)}</p>
            </div>
          )}
          {checked?.correct && <p className="text-ink-2">{current.explainEs}</p>}
        </div>

        {checked ? (
          <button type="button" onClick={proceed} autoFocus className="btn-primary w-full">
            Continuar
          </button>
        ) : (
          <button type="submit" disabled={!draft} className="btn-primary w-full">
            Comprobar
          </button>
        )}
      </form>
    </div>
  );
}
