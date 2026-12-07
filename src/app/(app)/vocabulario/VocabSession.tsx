"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, Lightbulb, Megaphone, MegaphoneOff, Mic, PartyPopper, Square, Volume2, XCircle } from "lucide-react";
import { shouldRevealAnswer, vocabScold, type Severity } from "@/lib/coach/persona";
import { useStoredFlag } from "@/lib/hooks/useStoredFlag";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { canRecognize, listen, speak, speakSequence, SpeechError, stopSpeaking, type Listening } from "@/lib/speech";
import { checkAnswer, qualityFromAttempts } from "@/lib/vocab/check";
import { formatInterval, review } from "@/lib/vocab/sm2";
import type { SessionCard } from "@/lib/vocab/session";

interface Props {
  cards: SessionCard[];
  stats: { due: number; learned: number; total: number; newToday: number };
  severity: Severity;
  maxAttempts: number;
  ttsRate: number;
}

type Status = "asking" | "wrong" | "done";
const noopSubscribe = () => () => {};

export function VocabSession({ cards, stats, severity, maxAttempts, ttsRate }: Props) {
  useStudyTimer("VOCABULARY");
  const [queue, setQueue] = useState<SessionCard[]>(cards);
  const [requeued, setRequeued] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState<Status>("asking");
  const [answer, setAnswer] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<string[]>([]);
  const [typo, setTypo] = useState(false);
  const [scold, setScold] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [done, setDone] = useState({ reviewed: 0, firstTry: 0 });
  const [coachVoice, setCoachVoice] = useStoredFlag("coach-voice", true);
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rec = useRef<Listening | null>(null);

  const card = queue[0];
  const revealed = card ? shouldRevealAnswer(attempts, maxAttempts) : false;

  useEffect(() => () => void stopSpeaking(), []);

  function check(text: string, mode: "text" | "voice") {
    if (!card || !text.trim()) return;
    const result = checkAnswer(text, card.term, mode);
    const n = attempts + 1;
    setAttempts(n);
    if (result.result === "wrong") {
      const msg = vocabScold(severity, n, card.meaningEs);
      setWrongAnswers((w) => [...w, text.trim()]);
      setScold(msg);
      setStatus("wrong");
      setAnswer("");
      if (coachVoice) {
        const parts = [{ text: msg, lang: "es" as const }];
        if (shouldRevealAnswer(n, maxAttempts)) parts.push({ text: `La palabra es: ${card.term}`, lang: "es" as const });
        void speakSequence(parts);
      }
      inputRef.current?.focus();
      return;
    }
    setTypo(result.result === "typo");
    setScold(null);
    setStatus("done");
    setAnswer(card.term);
    void speakSequence([
      { text: card.term, lang: "en", rate: ttsRate },
      { text: card.example, lang: "en", rate: ttsRate },
    ]);
  }

  async function dictate() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    setError(null);
    await stopSpeaking();
    setListening(true);
    const l = listen((partial) => setAnswer(partial));
    rec.current = l;
    try {
      const text = await l.result;
      setAnswer(text);
      if (text) check(text, "voice");
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono.");
    } finally {
      setListening(false);
      rec.current = null;
    }
  }

  function rate(chosen: 3 | 4 | 5) {
    if (!card) return;
    const quality = qualityFromAttempts(attempts, chosen, typo);
    void fetch("/api/vocab/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId: card.id, quality, wrongAnswers }),
    })
      .then((r) => {
        if (!r.ok) setError("No se pudo guardar el repaso. Revisa tu conexión.");
      })
      .catch(() => setError("No se pudo guardar el repaso. Revisa tu conexión."));

    setDone((d) => ({ reviewed: d.reviewed + 1, firstTry: d.firstTry + (attempts === 1 && !typo ? 1 : 0) }));
    // Fallada: vuelve una vez al final de esta sesión para afianzarla.
    const again = quality < 3 && !requeued.has(card.id);
    if (again) setRequeued((s) => new Set(s).add(card.id));
    setQueue((q) => (again ? [...q.slice(1), q[0]] : q.slice(1)));
    setStatus("asking");
    setAnswer("");
    setAttempts(0);
    setWrongAnswers([]);
    setTypo(false);
    setScold(null);
    setHint(false);
    void stopSpeaking();
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  const header = (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Tarjetas</h1>
        <p className="text-sm text-ink-2">
          {stats.learned} aprendidas · {stats.total} en total · {stats.newToday} nuevas hoy
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          if (coachVoice) void stopSpeaking();
          setCoachVoice(!coachVoice);
        }}
        aria-pressed={coachVoice}
        aria-label={coachVoice ? "Silenciar la voz del coach" : "Activar la voz del coach"}
        className={`grid size-10 place-items-center rounded-2xl shadow-soft ${coachVoice ? "bg-brand-soft text-brand" : "bg-card text-ink-2"}`}
      >
        {coachVoice ? <Megaphone className="size-5" aria-hidden="true" /> : <MegaphoneOff className="size-5" aria-hidden="true" />}
      </button>
    </div>
  );

  if (!card) {
    const pct = done.reviewed ? Math.round((done.firstTry / done.reviewed) * 100) : 0;
    return (
      <div className="space-y-5">
        {header}
        <section className="animate-pop space-y-3 rounded-3xl bg-card p-6 text-center shadow-soft">
          <PartyPopper className="mx-auto size-12 text-brand" aria-hidden="true" />
          <h2 className="text-xl font-extrabold">{done.reviewed ? "¡Repaso de hoy terminado!" : "No tienes tarjetas pendientes"}</h2>
          {done.reviewed > 0 && (
            <p className="text-ink-2">
              Repasaste {done.reviewed} tarjetas · {pct}% a la primera.
            </p>
          )}
          <p className="text-ink-2">Mañana tendrás nuevas palabras y los repasos que tocan. Repasar a diario es lo que fija el vocabulario.</p>
          <Link href="/practicar" className="inline-block rounded-2xl bg-brand px-4 py-2.5 font-bold text-white shadow-brand">
            Seguir practicando
          </Link>
        </section>
      </div>
    );
  }

  const progress = Math.round((done.reviewed / (done.reviewed + queue.length)) * 100);
  const preview = (q: number) => formatInterval(review(card, qualityFromAttempts(attempts, q as 3 | 4 | 5, typo)).interval);

  return (
    <div className="space-y-5">
      {header}
      <div>
        <div className="flex justify-between text-sm font-semibold text-ink-2">
          <span>Repaso de hoy</span>
          <span>{queue.length} pendientes</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del repaso">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <article key={card.id + (requeued.has(card.id) ? "-2" : "")} aria-label="Tarjeta" className="animate-pop space-y-4 rounded-3xl bg-card p-5 shadow-soft">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-brand">{card.category}</span>
          <span className="rounded-full bg-bg px-2.5 py-0.5 text-ink-2">{card.level}</span>
          {card.isNew && <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-ok-ink">Nueva</span>}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-ink-2">¿Cómo se dice en inglés?</p>
          <p className="text-[28px] font-extrabold leading-tight">{card.meaningEs}</p>
        </div>
        <p className="rounded-2xl bg-bg p-3 text-lg italic">{status === "done" ? card.example : card.cloze}</p>

        {status !== "done" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              check(answer, "text");
            }}
            className="space-y-3"
          >
            <label htmlFor="respuesta-tarjeta" className="sr-only">La palabra en inglés</label>
            <div className="flex gap-2">
              <input
                id="respuesta-tarjeta"
                ref={inputRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                autoFocus
                placeholder="Escribe la palabra"
                className={`min-w-0 flex-1 rounded-2xl border-2 bg-card px-4 py-3 text-lg ${status === "wrong" ? "border-bad" : "border-edge"}`}
              />
              {voiceOk && (
                <button type="button" onClick={dictate} aria-pressed={listening} aria-label={listening ? "Detener" : "Decir la palabra"} className={`grid size-14 place-items-center rounded-2xl text-white shadow-brand ${listening ? "animate-pulse bg-bad" : "bg-brand"}`}>
                  {listening ? <Square className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={!answer.trim()} className="flex-1 rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand disabled:opacity-40">
                Comprobar
              </button>
              {!hint && !revealed && (
                <button type="button" onClick={() => setHint(true)} className="flex items-center gap-1 rounded-2xl bg-warn-soft px-4 py-3 font-semibold text-warn-ink">
                  <Lightbulb className="size-4" aria-hidden="true" /> Pista
                </button>
              )}
            </div>
            {hint && !revealed && (
              <p className="text-sm text-ink-2">
                Empieza por «{card.term.charAt(0)}» y tiene {card.term.length} caracteres.
              </p>
            )}
          </form>
        ) : (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-2xl font-extrabold text-ok-ink">
              <CheckCircle2 className="size-6" aria-hidden="true" /> {card.term}
              <button type="button" onClick={() => void speak(card.term, ttsRate)} aria-label={`Escuchar ${card.term}`} className="text-brand">
                <Volume2 className="size-5" aria-hidden="true" />
              </button>
            </p>
            <button type="button" onClick={() => void speak(card.example, ttsRate)} className="flex items-center gap-1 text-sm font-semibold text-brand">
              <Volume2 className="size-4" aria-hidden="true" /> Escuchar el ejemplo
            </button>
            {typo && <p className="rounded-2xl bg-warn-soft p-3 text-sm font-semibold text-warn-ink">Aceptada, pero ojo con la ortografía: se escribe «{card.term}».</p>}
            {attempts > 1 || typo ? (
              <>
                <p className="text-sm text-ink-2">{attempts > 1 ? "Como fallaste antes, volverá al final de este repaso y mañana otra vez." : "La repasarás pronto para fijar la ortografía."}</p>
                <button type="button" onClick={() => rate(3)} autoFocus className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
                  Continuar
                </button>
              </>
            ) : (
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="¿Qué tan fácil fue?">
                {([
                  [3, "Difícil", "bg-warn-soft text-warn-ink"],
                  [4, "Bien", "bg-brand text-white shadow-brand"],
                  [5, "Fácil", "bg-ok-soft text-ok-ink"],
                ] as const).map(([q, label, cls]) => (
                  <button key={q} type="button" onClick={() => rate(q)} autoFocus={q === 4} className={`rounded-2xl px-2 py-3 font-bold ${cls}`}>
                    {label}
                    <span className="block text-xs font-semibold opacity-80">{preview(q)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </article>

      <div aria-live="polite" className="space-y-3">
        {status === "wrong" && scold && (
          <p role="alert" className={`flex items-start gap-2 rounded-2xl p-3 font-bold animate-shake ${severity === "DURO" ? "bg-bad text-white" : severity === "FIRME" ? "bg-bad-soft text-bad-ink" : "bg-warn-soft text-warn-ink"}`}>
            <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> {scold}
          </p>
        )}
        {status === "wrong" && revealed && (
          <p className="rounded-2xl bg-card p-3 shadow-soft">
            La palabra es <strong className="text-lg">{card.term}</strong>. Escríbela tú para continuar.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-bad-soft p-3 font-semibold text-bad-ink">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
