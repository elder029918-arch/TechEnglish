"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Headphones, Mic, MicOff, PartyPopper, Snail, Square, Volume2 } from "lucide-react";
import { GenerateButton } from "@/components/GenerateButton";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { ScoldBanner } from "@/components/coach/ScoldBanner";
import { praise, pronunciationScold, shouldRevealAnswer, type Severity } from "@/lib/coach/persona";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { plainText } from "@/lib/listening/bank";
import { pronunciationTip, type PronunciationResult } from "@/lib/pronunciation/score";
import { canRecognize, listen, speak, speakSequence, SpeechError, stopSpeaking, type Listening } from "@/lib/speech";

interface Item {
  id: string;
  level: string;
  marked: string;
  es: string;
}

interface Props {
  items: Item[];
  mastered: number;
  severity: Severity;
  maxAttempts: number;
  passScore: number;
  ttsRate: number;
}

const noopSubscribe = () => () => {};

export function PronunciationSession({ items, mastered, severity, maxAttempts, passScore, ttsRate }: Props) {
  useStudyTimer("PRONUNCIATION");
  const router = useRouter();
  const [coachVoice] = useCoachVoice();
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => true);
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [heard, setHeard] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [passed, setPassed] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scores, setScores] = useState<{ score: number; firstTry: boolean; skipped: boolean }[]>([]);
  const rec = useRef<Listening | null>(null);

  const item = items[index];
  const text = item ? plainText(item.marked) : "";
  const canSkip = shouldRevealAnswer(attempts, maxAttempts);

  useEffect(() => () => void stopSpeaking(), []);

  function reset() {
    setAttempts(0);
    setResult(null);
    setHeard("");
    setMessage(null);
    setPassed(false);
    setError(null);
  }

  async function save(transcript: string, attemptNo: number, skipped = false): Promise<PronunciationResult | null> {
    try {
      const res = await fetch("/api/pronunciation/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentenceId: item.id, transcript, attemptNo, skipped }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo calificar.");
      return data as PronunciationResult;
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo calificar.");
      return null;
    }
  }

  async function record() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    setError(null);
    await stopSpeaking();
    setListening(true);
    setHeard("");
    const l = listen((partial) => setHeard(partial));
    rec.current = l;
    let transcript = "";
    try {
      transcript = await l.result;
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono.");
      return;
    } finally {
      setListening(false);
      rec.current = null;
    }
    setHeard(transcript);
    if (!transcript) {
      setError("No te escuché. Toca el micrófono y lee la frase en voz alta.");
      return;
    }
    const n = attempts + 1;
    const r = await save(transcript, n);
    if (!r) return;
    setAttempts(n);
    setResult(r);
    if (r.passed) {
      const msg = praise(n);
      setMessage(msg);
      setPassed(true);
      setScores((s) => [...s, { score: r.score, firstTry: n === 1, skipped: false }]);
      if (coachVoice) void speakSequence([{ text: msg, lang: "es" }]);
    } else {
      const msg = pronunciationScold(severity, n, r.missed);
      setMessage(msg);
      // Regaño en español y luego el modelo: primero las palabras falladas, despacio, y la frase completa.
      void speakSequence([
        ...(coachVoice ? [{ text: msg, lang: "es" as const }] : []),
        ...r.missed.slice(0, 3).map((w) => ({ text: w, lang: "en" as const, rate: 0.7 })),
        { text, lang: "en", rate: ttsRate },
      ]);
    }
  }

  async function skip() {
    await save(heard, attempts + 1, true);
    setScores((s) => [...s, { score: result?.score ?? 0, firstTry: false, skipped: true }]);
    next();
  }

  function next() {
    reset();
    setIndex((i) => i + 1);
    void stopSpeaking();
  }

  const header = (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Pronunciación</h1>
        <p className="text-sm text-ink-2">
          {mastered} {mastered === 1 ? "frase dominada" : "frases dominadas"} · necesitas {passScore}% para pasar
        </p>
      </div>
      <CoachVoiceToggle />
    </div>
  );

  if (!voiceOk) {
    return (
      <div className="space-y-5">
        {header}
        <section className="space-y-3 rounded-3xl bg-card p-6 text-center shadow-soft">
          <MicOff className="mx-auto size-12 text-ink-2" aria-hidden="true" />
          <h2 className="text-xl font-extrabold">Tu navegador no reconoce voz</h2>
          <p className="text-ink-2">
            Para evaluar tu pronunciación usa <strong>Chrome o Edge</strong> en el computador, o la <strong>app de Android</strong>. Firefox y algunos navegadores de iPhone no tienen reconocimiento de voz.
          </p>
        </section>
      </div>
    );
  }

  if (!item) {
    const avg = scores.length ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length) : 0;
    const first = scores.filter((s) => s.firstTry).length;
    const skipped = scores.filter((s) => s.skipped).length;
    return (
      <div className="space-y-5">
        {header}
        <section className="animate-pop space-y-3 rounded-3xl bg-card p-6 text-center shadow-soft">
          <PartyPopper className="mx-auto size-12 text-brand" aria-hidden="true" />
          <h2 className="text-xl font-extrabold">¡Sesión de pronunciación terminada!</h2>
          <p className="text-ink-2">
            Promedio {avg}% · {first} a la primera{skipped ? ` · ${skipped} saltadas (volverán a salir)` : ""}.
          </p>
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setScores([]);
              reset();
              router.refresh();
            }}
            className="rounded-2xl bg-brand px-4 py-2.5 font-bold text-white shadow-brand"
          >
            Otra sesión
          </button>
          <GenerateButton
            kind="LISTENING"
            label="Crear 10 frases nuevas con IA"
            onDone={() => {
              setIndex(0);
              setScores([]);
              reset();
            }}
          />
        </section>
      </div>
    );
  }

  const tips = result ? [...new Set(result.missed.map(pronunciationTip).filter((t): t is string => Boolean(t)))].slice(0, 2) : [];
  const progress = Math.round((index / items.length) * 100);

  return (
    <div className="space-y-5">
      {header}
      <div>
        <div className="flex justify-between text-sm font-semibold text-ink-2">
          <span>
            Frase {index + 1} de {items.length}
          </span>
          <span>Nivel {item.level}</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la sesión">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <article key={item.id} aria-label="Frase para leer en voz alta" className="animate-pop space-y-4 rounded-3xl bg-card p-5 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-2">Lee en voz alta</p>
        <p className="text-2xl font-bold leading-snug" lang="en" data-testid="frase-pronunciar">
          {result
            ? result.words.map((w, i) => (
                <span key={i}>
                  {w.ok ? (
                    <span className="text-ok-ink">{w.text}</span>
                  ) : (
                    <button type="button" onClick={() => void speak(w.text, 0.7)} className="rounded bg-bad-soft px-1 text-bad-ink underline decoration-wavy" aria-label={`${w.text}: no se entendió, escuchar`}>
                      {w.text}
                    </button>
                  )}{" "}
                </span>
              ))
            : text}
        </p>
        <p className="text-ink-2">{item.es}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => void speak(text, ttsRate)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-soft px-3 py-2.5 font-semibold text-brand">
            <Headphones className="size-5" aria-hidden="true" /> Escuchar modelo
          </button>
          <button type="button" onClick={() => void speak(text, 0.7)} aria-label="Escuchar modelo despacio" className="grid place-items-center rounded-2xl bg-brand-soft px-4 text-brand">
            <Snail className="size-5" aria-hidden="true" />
          </button>
        </div>

        {!passed && (
          <button
            type="button"
            onClick={() => void record()}
            aria-pressed={listening}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-lg font-bold text-white shadow-brand ${listening ? "animate-pulse bg-bad" : "bg-brand"}`}
          >
            {listening ? <Square className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
            {listening ? "Escuchando… toca para terminar" : attempts ? "Intentar de nuevo" : "Grabar mi voz"}
          </button>
        )}
        {heard && (
          <p className="text-sm text-ink-2">
            Se entendió: <span className="italic" lang="en">«{heard}»</span>
          </p>
        )}
      </article>

      <div aria-live="polite" className="space-y-3">
        {result && message && (
          <ScoldBanner ok={passed} message={`${message} (${result.score}%)`} severity={severity} />
        )}
        {!passed && tips.length > 0 && (
          <ul className="space-y-1 rounded-2xl bg-warn-soft p-3 text-sm text-warn-ink" aria-label="Consejos de pronunciación">
            {tips.map((t) => (
              <li key={t}>💡 {t}</li>
            ))}
          </ul>
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-bad-soft p-3 font-semibold text-bad-ink">
            {error}
          </p>
        )}
        {passed && (
          <button type="button" onClick={next} autoFocus className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
            {index + 1 < items.length ? "Siguiente frase" : "Ver resultado"}
          </button>
        )}
        {!passed && canSkip && (
          <div className="rounded-2xl bg-card p-3 text-sm shadow-soft">
            <p>El reconocimiento de voz no es perfecto. Si ya lo dices bien y aun así no te entiende, puedes saltarla (volverá a salir otro día).</p>
            <button type="button" onClick={() => void skip()} className="mt-2 flex items-center gap-1 font-semibold text-brand">
              <Volume2 className="size-4" aria-hidden="true" /> Saltar esta frase
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
