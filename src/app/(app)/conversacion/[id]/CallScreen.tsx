"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronLeft, Keyboard, Lightbulb, Megaphone, MegaphoneOff, Mic, PhoneOff, Send, Square, Volume2 } from "lucide-react";
import type { Severity } from "@/lib/coach/persona";
import type { NextStep, TurnFeedback } from "@/lib/conversation/feedback";
import { canRecognize, listen, speak, speakSequence, SpeechError, stopSpeaking, type Listening, type SpeechPart } from "@/lib/speech";
import { useStoredFlag } from "@/lib/hooks/useStoredFlag";
import { FeedbackCard } from "./FeedbackCard";

type Line = { role: "customer" | "agent"; text: string };
type Phase = "idle" | "listening" | "thinking" | "done";

interface Props {
  scenario: { id: string; title: string; opener: string; tips: string[]; level: string; partnerLabel?: string; studentRole?: string };
  severity: Severity;
  maxAttempts: number;
  ttsRate: number;
}

const noopSubscribe = () => () => {};

interface LastTurn {
  said: string;
  attempt: number;
  feedback: TurnFeedback;
  step: NextStep;
}

export function CallScreen({ scenario, severity, maxAttempts, ttsRate }: Props) {
  const [lines, setLines] = useState<Line[]>([{ role: "customer", text: scenario.opener }]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [attemptNo, setAttemptNo] = useState(1);
  const [last, setLast] = useState<LastTurn | null>(null);
  const [partial, setPartial] = useState("");
  const [typed, setTyped] = useState("");
  const [typingPref, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTips, setShowTips] = useState(false);
  const [stats, setStats] = useState({ turns: 0, errors: 0, minutes: 0 });
  // Soporte de voz: solo se sabe en el cliente (en el servidor se asume que sí).
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => true);
  // Voz del coach: lee el regaño en español (se puede silenciar; se recuerda en este dispositivo).
  const [coachVoice, setCoachVoice] = useStoredFlag("coach-voice", true);
  const startedAt = useRef(0);
  const listening = useRef<Listening | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    return () => {
      listening.current?.stop();
      void stopSpeaking();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines, last, phase]);

  const customerLine = [...lines].reverse().find((l) => l.role === "customer")?.text ?? scenario.opener;

  async function finish(stopVoice = true) {
    if (phase === "done") return;
    listening.current?.stop();
    if (stopVoice) void stopSpeaking();
    setPhase("done");
    try {
      const res = await fetch("/api/conversation/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startedAt: startedAt.current }),
      });
      const data = (await res.json()) as { minutes?: number };
      setStats((s) => ({ ...s, minutes: data.minutes ?? 0 }));
    } catch {
      // Si falla, la llamada igual termina; solo no se suman los minutos.
    }
  }

  function advance(agentText: string, customerReply: string, resolved: boolean, coachText?: string) {
    setLines((ls) => [...ls, { role: "agent", text: agentText }, { role: "customer", text: customerReply }]);
    setAttemptNo(1);
    const parts: SpeechPart[] = [];
    if (coachVoice && coachText) parts.push({ text: coachText, lang: "es" });
    parts.push({ text: customerReply, lang: "en", rate: ttsRate });
    void speakSequence(parts);
    // Al terminar la llamada se deja que la despedida se escuche completa.
    if (resolved) void finish(false);
  }

  /** Regaño en voz alta y la frase corregida en inglés para que la repita. */
  function sayScold(fb: TurnFeedback) {
    const parts: SpeechPart[] = [];
    if (coachVoice) parts.push({ text: fb.scold, lang: "es" }, { text: "Dilo así:", lang: "es" });
    parts.push({ text: fb.corrected, lang: "en", rate: Math.max(0.7, ttsRate * 0.9) });
    void speakSequence(parts);
  }

  async function submit(utterance: string, inputMode: "voice" | "text") {
    const text = utterance.trim();
    if (!text) {
      setError("No te escuché. Toca el micrófono y habla en inglés, o escribe tu respuesta.");
      setPhase("idle");
      return;
    }
    setError(null);
    setPhase("thinking");
    try {
      const res = await fetch("/api/conversation/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId: scenario.id, history: lines.slice(1), utterance: text, attemptNo, inputMode }),
      });
      const data = (await res.json().catch(() => ({}))) as { feedback?: TurnFeedback; step?: NextStep; error?: string };
      if (!res.ok || !data.feedback || !data.step) {
        setError(data.error ?? "No se pudo evaluar tu respuesta. Inténtalo otra vez.");
        setPhase("idle");
        return;
      }
      const { feedback, step } = data;
      setLast({ said: text, attempt: attemptNo, feedback, step });
      setStats((s) => ({ ...s, turns: s.turns + 1, errors: s.errors + feedback.errors.length }));
      setTyped("");
      setPhase("idle");
      if (step.kind === "advance") advance(text, feedback.customer_reply, step.resolved, feedback.scold);
      else {
        setAttemptNo(step.attemptNo);
        sayScold(feedback);
      }
    } catch {
      setError("Sin conexión. Revisa tu internet e inténtalo otra vez.");
      setPhase("idle");
    }
  }

  async function toggleMic() {
    if (phase === "listening") {
      listening.current?.stop();
      return;
    }
    if (phase !== "idle") return;
    setError(null);
    setPartial("");
    await stopSpeaking();
    setPhase("listening");
    const l = listen(setPartial);
    listening.current = l;
    try {
      const text = await l.result;
      listening.current = null;
      await submit(text, "voice");
    } catch (e) {
      listening.current = null;
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono. Escribe tu respuesta.");
      setPhase("idle");
      setTyping(true);
    }
  }

  function skip() {
    if (!last) return;
    advance(last.feedback.corrected, last.feedback.customer_reply, last.feedback.call_resolved);
    setLast(null);
  }

  const typing = typingPref || !voiceOk;
  const busy = phase === "thinking" || phase === "listening";
  const retrying = last?.step.kind === "retry" && attemptNo > 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/conversacion" aria-label="Volver a la lista de llamadas" className="grid size-10 place-items-center rounded-2xl bg-card shadow-soft">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[20px] font-extrabold tracking-tight">{scenario.title}</h1>
          <p className="text-xs text-ink-2">{scenario.partnerLabel ? `Conversación ${scenario.level} · hablas con: ${scenario.partnerLabel}` : `Llamada ${scenario.level} · tú eres el agente`}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (coachVoice) void stopSpeaking();
            setCoachVoice(!coachVoice);
          }}
          aria-pressed={coachVoice}
          aria-label={coachVoice ? "Silenciar la voz del coach" : "Activar la voz del coach"}
          title={coachVoice ? "Voz del coach activada" : "Voz del coach silenciada"}
          className={`grid size-10 place-items-center rounded-2xl shadow-soft ${coachVoice ? "bg-brand-soft text-brand" : "bg-card text-ink-2"}`}
        >
          {coachVoice ? <Megaphone className="size-5" aria-hidden="true" /> : <MegaphoneOff className="size-5" aria-hidden="true" />}
        </button>
        {phase !== "done" && (
          <button
            type="button"
            onClick={() => void finish()}
            className="flex items-center gap-1.5 rounded-2xl bg-bad px-3 py-2 text-sm font-bold text-white shadow-soft"
          >
            <PhoneOff className="size-4" aria-hidden="true" /> Colgar
          </button>
        )}
      </div>

      {/* Transcripción de la llamada: subtítulos de todo lo que dice el cliente. */}
      <ol aria-label="Transcripción de la llamada" className="space-y-2">
        {lines.map((l, i) => (
          <li key={i} className={`flex ${l.role === "agent" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-3xl px-4 py-2.5 shadow-soft ${
                l.role === "agent" ? "rounded-br-lg bg-brand text-white" : "rounded-bl-lg bg-card"
              } ${i === lines.length - 1 ? "animate-pop" : ""}`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wide opacity-70">{l.role === "agent" ? "Tú" : (scenario.partnerLabel ?? "Cliente")}</p>
              <p className="leading-snug">{l.text}</p>
              {l.role === "customer" && (
                <button
                  type="button"
                  onClick={() => void speak(l.text, ttsRate)}
                  className="mt-1 flex items-center gap-1 text-xs font-semibold text-brand"
                  aria-label={`Escuchar otra vez: ${l.text}`}
                >
                  <Volume2 className="size-3.5" aria-hidden="true" /> Escuchar
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div aria-live="polite" className="space-y-3">
        {last && <FeedbackCard key={`${lines.length}-${last.attempt}`} said={last.said} feedback={last.feedback} severity={severity} />}

        {retrying && last?.step.kind === "retry" && (
          <div className="rounded-3xl bg-warn-soft p-4 text-warn-ink">
            <p className="font-bold">Repite tu respuesta corregida (intento {attemptNo}{maxAttempts > 0 ? ` de ${maxAttempts}` : ""}).</p>
            <p className="text-sm">{scenario.partnerLabel ? `${scenario.partnerLabel} sigue esperando` : "El cliente sigue esperando"}: «{customerLine}»</p>
            {last.step.canSkip && (
              <button type="button" onClick={skip} className="mt-2 text-sm font-bold underline">
                Seguir con la versión corregida
              </button>
            )}
          </div>
        )}

        {phase === "listening" && (
          <p className="rounded-3xl bg-card p-4 text-center shadow-soft">
            <span className="block text-xs font-bold uppercase text-brand">Escuchando…</span>
            <span className="text-lg">{partial || "Habla en inglés"}</span>
          </p>
        )}
        {phase === "thinking" && (
          <p role="status" className="rounded-3xl bg-card p-4 text-center text-ink-2 shadow-soft">
            El coach está revisando tu respuesta…
          </p>
        )}
        {error && (
          <p role="alert" className="animate-shake rounded-3xl bg-bad-soft p-4 font-semibold text-bad-ink">
            {error}
          </p>
        )}
      </div>

      {phase === "done" ? (
        <section aria-labelledby="fin" className="animate-pop space-y-3 rounded-3xl bg-card p-5 text-center shadow-soft">
          <h2 id="fin" className="text-xl font-extrabold">{scenario.partnerLabel ? "Conversación terminada" : "Llamada terminada"}</h2>
          <dl className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-brand-soft p-2"><dt className="text-xs text-ink-2">Turnos</dt><dd className="text-lg font-extrabold">{stats.turns}</dd></div>
            <div className="rounded-2xl bg-bad-soft p-2"><dt className="text-xs text-ink-2">Errores</dt><dd className="text-lg font-extrabold">{stats.errors}</dd></div>
            <div className="rounded-2xl bg-ok-soft p-2"><dt className="text-xs text-ink-2">Minutos</dt><dd className="text-lg font-extrabold">{stats.minutes}</dd></div>
          </dl>
          <div className="flex justify-center gap-2">
            <Link href="/conversacion" className="rounded-2xl bg-brand px-4 py-2.5 font-bold text-white shadow-brand">{scenario.partnerLabel ? "Otra conversación" : "Otra llamada"}</Link>
            <Link href="/progreso" className="rounded-2xl bg-brand-soft px-4 py-2.5 font-bold text-brand">Ver progreso</Link>
          </div>
        </section>
      ) : (
        <div className="sticky bottom-24 z-10 space-y-3 rounded-3xl bg-bg/90 py-2 backdrop-blur md:bottom-2">
          {showTips && (
            <ul className="space-y-1 rounded-3xl bg-card p-4 text-sm shadow-soft">
              {scenario.tips.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          )}
          {typing && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit(typed, "text");
              }}
              className="flex gap-2"
            >
              <label htmlFor="respuesta" className="sr-only">Tu respuesta en inglés</label>
              <input
                id="respuesta"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                maxLength={600}
                autoComplete="off"
                placeholder="Escribe tu respuesta en inglés"
                disabled={busy}
                className="min-w-0 flex-1 rounded-2xl border border-edge bg-card px-4 py-3 shadow-soft"
              />
              <button type="submit" disabled={busy || !typed.trim()} aria-label="Enviar respuesta" className="grid size-12 place-items-center rounded-2xl bg-brand text-white shadow-brand disabled:opacity-50">
                <Send className="size-5" aria-hidden="true" />
              </button>
            </form>
          )}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setShowTips((v) => !v)}
              aria-pressed={showTips}
              aria-label="Frases útiles"
              className="grid size-12 place-items-center rounded-2xl bg-card text-warn shadow-soft"
            >
              <Lightbulb className="size-5" aria-hidden="true" />
            </button>
            {voiceOk && (
              <button
                type="button"
                onClick={toggleMic}
                disabled={phase === "thinking"}
                aria-pressed={phase === "listening"}
                aria-label={phase === "listening" ? "Terminar de hablar" : "Hablar"}
                className={`grid size-20 place-items-center rounded-full text-white shadow-brand transition-transform active:scale-95 disabled:opacity-50 ${
                  phase === "listening" ? "animate-pulse bg-bad" : "bg-hero"
                }`}
              >
                {phase === "listening" ? <Square className="size-7" aria-hidden="true" /> : <Mic className="size-8" aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setTyping((v) => !v)}
              aria-pressed={typing}
              aria-label="Escribir en vez de hablar"
              className="grid size-12 place-items-center rounded-2xl bg-card text-brand shadow-soft"
            >
              <Keyboard className="size-5" aria-hidden="true" />
            </button>
          </div>
          {!voiceOk && <p className="text-center text-xs text-ink-2">Tu navegador no reconoce voz: escribe tus respuestas (en Chrome o en la app Android sí puedes hablar).</p>}
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
