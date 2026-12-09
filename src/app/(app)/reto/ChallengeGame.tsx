"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Flame, Timer, Trophy, Volume2, Zap } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { pointsFor, type ChallengeQuestion } from "@/lib/challenge/build";
import { challengeVerdict, type Severity } from "@/lib/coach/persona";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { isNativeApp, speak, speakSequence, stopSpeaking } from "@/lib/speech";

interface Props {
  questions: ChallengeQuestion[];
  best: number;
  seconds: number;
  severity: Severity;
  ttsRate: number;
}

type Phase = "intro" | "playing" | "over";

export function ChallengeGame({ questions, best, seconds, severity, ttsRate }: Props) {
  useStudyTimer("CHALLENGE");
  const router = useRouter();
  const [coachVoice] = useCoachVoice();
  const [phase, setPhase] = useState<Phase>("intro");
  const [qs, setQs] = useState(questions);
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(seconds);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [picked, setPicked] = useState<{ choice: string; ok: boolean } | null>(null);
  const [outcome, setOutcome] = useState<{ best: number; record: boolean; verdict: string } | null>(null);
  const endAt = useRef(0);
  const stats = useRef({ points: 0, correct: 0, answered: 0 });
  const finished = useRef(false);
  const q = qs[idx];

  useEffect(() => () => void stopSpeaking(), []);

  // La frase de escucha suena sola al aparecer la pregunta.
  useEffect(() => {
    if (phase === "playing" && q?.audio) void speak(q.audio, ttsRate);
  }, [phase, q, ttsRate]);

  async function finish() {
    if (finished.current) return;
    finished.current = true;
    setPhase("over");
    void stopSpeaking();
    const s = stats.current;
    let result = { best: Math.max(best, s.points), record: s.points > best && s.points > 0 };
    try {
      const res = await fetch("/api/challenge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
      if (res.ok) result = await res.json();
    } catch {
      // Sin conexión: se muestra el resultado igual.
    }
    const verdict = challengeVerdict(severity, s.correct, s.answered, result.record);
    setOutcome({ ...result, verdict });
    if (coachVoice) void speakSequence([{ text: verdict, lang: "es" }]);
  }

  useEffect(() => {
    if (phase !== "playing") return;
    const t = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining <= 0) {
        clearInterval(t);
        void finish();
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function start() {
    const canSpeak = isNativeApp() || (typeof window !== "undefined" && "speechSynthesis" in window);
    setQs(canSpeak ? questions : questions.filter((x) => x.kind !== "escucha"));
    stats.current = { points: 0, correct: 0, answered: 0 };
    finished.current = false;
    endAt.current = Date.now() + seconds * 1000;
    setIdx(0);
    setLeft(seconds);
    setPoints(0);
    setCombo(0);
    setCorrect(0);
    setAnswered(0);
    setPicked(null);
    setOutcome(null);
    setPhase("playing");
  }

  function answer(choice: string) {
    if (!q || picked || phase !== "playing") return;
    const ok = choice === q.answer;
    const s = stats.current;
    s.answered++;
    if (ok) {
      const c = combo + 1;
      s.points += pointsFor(c);
      s.correct++;
      setCombo(c);
    } else {
      setCombo(0);
    }
    setPoints(s.points);
    setCorrect(s.correct);
    setAnswered(s.answered);
    setPicked({ choice, ok });
    setTimeout(() => {
      setPicked(null);
      if (idx + 1 >= qs.length) void finish();
      else setIdx(idx + 1);
    }, ok ? 350 : 900);
  }

  const header = (
    <BackHeader href="/practicar" label="Volver a Practicar" title="Reto rápido">
      <CoachVoiceToggle />
    </BackHeader>
  );

  if (phase === "intro") {
    return (
      <div className="space-y-5">
        {header}
        <section className="sheet space-y-3 p-5">
          <Zap className="size-10 text-pitch" aria-hidden="true" />
          <p className="text-lg font-bold leading-snug">{seconds} segundos. Responde todas las que puedas.</p>
          <p className="text-sm text-ink-2">Vocabulario, completar frases, gramática y escucha, mezclados. Cada acierto vale 10 puntos; desde 3 seguidos, +5 de bono. Si fallas, la racha vuelve a cero.</p>
          <p className="flex items-center gap-2 font-bold">
            <Trophy className="size-5" aria-hidden="true" /> Tu récord: {best} puntos
          </p>
          <button type="button" onClick={start} className="btn-primary w-full">
            ¡Empezar!
          </button>
        </section>
      </div>
    );
  }

  if (phase === "over") {
    return (
      <div className="space-y-5">
        {header}
        <section className="sheet animate-pop space-y-3 p-6 text-center">
          <Trophy className={`mx-auto size-14 ${outcome?.record ? "text-warn" : "text-pitch"}`} aria-hidden="true" />
          <h2 className="display-title text-[30px]">{outcome?.record ? "¡Nuevo récord!" : "¡Tiempo!"}</h2>
          <p className="font-display text-[64px] leading-none font-black text-pitch" data-testid="puntos-reto">
            {points} puntos
          </p>
          <p className="text-ink-2">
            {correct} de {answered} correctas · récord {outcome?.best ?? Math.max(best, points)}
          </p>
          {outcome && <p className="font-semibold">{outcome.verdict}</p>}
          <button
            type="button"
            onClick={() => {
              setPhase("intro");
              router.refresh();
            }}
            className="btn-primary w-full"
          >
            Jugar otra vez
          </button>
        </section>
      </div>
    );
  }

  const timePct = Math.round((left / seconds) * 100);

  return (
    <div className="space-y-4">
      {header}
      <div className="font-display flex items-center justify-between gap-3 font-black">
        <span className={`flex items-center gap-1 text-[34px] leading-none ${left <= 10 ? "text-pen-ink" : ""}`} role="timer" aria-label={`Quedan ${left} segundos`}>
          <Timer className="size-6" aria-hidden="true" /> {left}s
        </span>
        {combo >= 2 && (
          <span className="animate-pop tag !border-warn !bg-warn-soft !text-warn-ink flex items-center gap-1 !text-base" key={combo}>
            <Flame className="size-4" aria-hidden="true" /> x{combo}
          </span>
        )}
        <span className="text-[34px] leading-none" aria-live="polite">
          {points} pts
        </span>
      </div>
      <div className="bar-track h-3">
        <div className={`bar-fill transition-all duration-300 ${left <= 10 ? "bar-bad" : ""}`} style={{ width: `${timePct}%` }} />
      </div>

      {q && (
        <article key={q.id} aria-label="Pregunta del reto" className={`sheet space-y-4 p-5 ${picked && !picked.ok ? "animate-shake" : "animate-pop"}`}>
          <p className="hand text-lg">{q.label}</p>
          {q.audio ? (
            <button type="button" onClick={() => void speak(q.audio!, ttsRate)} className="btn-secondary">
              <Volume2 className="size-5" aria-hidden="true" /> Escuchar otra vez
            </button>
          ) : (
            <p className="text-2xl font-bold leading-snug" lang={q.kind === "vocab" ? "es" : "en"} data-testid="pregunta-reto">
              {q.prompt}
            </p>
          )}
          <div className="grid gap-2">
            {q.options.map((o) => {
              const state = picked ? (o === q.answer ? "ok" : o === picked.choice ? "bad" : "") : "";
              return (
                <button
                  key={o}
                  type="button"
                  onClick={() => answer(o)}
                  disabled={Boolean(picked)}
                  lang="en"
                  className={`min-h-12 rounded-[4px_10px_5px_9px] border-2 bg-card px-4 py-3 text-left text-lg font-bold transition-colors ${state === "ok" ? "border-ok bg-ok-soft" : state === "bad" ? "border-bad bg-bad-soft" : "border-line active:scale-[0.98]"}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </article>
      )}
    </div>
  );
}
