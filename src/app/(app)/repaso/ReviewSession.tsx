"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PartyPopper, Send, Sparkles, Trophy, Volume2 } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { ScoldBanner } from "@/components/coach/ScoldBanner";
import { praise, reviewScold, type Severity } from "@/lib/coach/persona";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { speak, speakSequence, stopSpeaking } from "@/lib/speech";

interface Item {
  id: string;
  category: string;
  original: string;
  options?: string[];
  mode: "elige" | "escribe";
}

interface Props {
  items: Item[];
  pending: number;
  masterAfter: number;
  severity: Severity;
  maxAttempts?: number;
  ttsRate: number;
}

interface Result {
  correct: boolean;
  mastered: boolean;
  explanation: string;
  correction: string | null;
}

export function ReviewSession({ items, pending, masterAfter, severity, ttsRate }: Props) {
  useStudyTimer("REVIEW");
  const router = useRouter();
  const [coachVoice] = useCoachVoice();
  const [index, setIndex] = useState(0);
  // Si eliges mal, el ejercicio pasa a «escríbelo tú» (hasta acertar).
  const [mode, setMode] = useState(items[0]?.mode ?? "escribe");
  const [text, setText] = useState("");
  const [attempt, setAttempt] = useState(1);
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ firstTry: boolean; mastered: boolean }[]>([]);
  const item = items[index];
  const passed = result?.correct ?? false;

  useEffect(() => () => void stopSpeaking(), []);

  async function check(answer: string) {
    if (!item || !answer.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/errors/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ errorId: item.id, answer, attemptNo: attempt, mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo revisar.");
      const r = data as Result;
      setResult(r);
      if (r.correct) {
        const msg = r.mastered ? `${praise(attempt)} ¡Error dominado! Ya no volverá a salir.` : praise(attempt);
        setMessage(msg);
        setDone((d) => [...d, { firstTry: attempt === 1, mastered: r.mastered }]);
        void speakSequence([...(coachVoice ? [{ text: msg, lang: "es" as const }] : []), ...(r.correction ? [{ text: r.correction, lang: "en" as const, rate: ttsRate }] : [])]);
      } else {
        const msg = reviewScold(severity, attempt);
        setMessage(msg);
        setAttempt((a) => a + 1);
        setMode("escribe");
        if (coachVoice) void speakSequence([{ text: msg, lang: "es" }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo revisar.");
    } finally {
      setLoading(false);
    }
  }

  function next() {
    const i = index + 1;
    setIndex(i);
    setMode(items[i]?.mode ?? "escribe");
    setText("");
    setAttempt(1);
    setResult(null);
    setMessage(null);
    setError(null);
    void stopSpeaking();
  }

  const header = (
    <BackHeader href="/practicar" label="Volver a Practicar" title="Repaso de mis errores">
      <CoachVoiceToggle />
    </BackHeader>
  );

  if (!items.length) {
    return (
      <div className="space-y-5">
        {header}
        <section className="sheet space-y-3 p-6 text-center">
          <Trophy className="mx-auto size-12 text-pitch" aria-hidden="true" />
          <h2 className="display-title text-[30px]">No tienes errores pendientes</h2>
          <p className="text-ink-2">Cada error que cometas en llamadas, escritura o entrevistas aparecerá aquí para que lo corrijas hasta dominarlo.</p>
        </section>
      </div>
    );
  }

  if (!item) {
    const first = done.filter((d) => d.firstTry).length;
    const mastered = done.filter((d) => d.mastered).length;
    return (
      <div className="space-y-5">
        {header}
        <section className="sheet animate-pop space-y-3 p-6 text-center">
          <PartyPopper className="mx-auto size-12 text-pitch" aria-hidden="true" />
          <h2 className="display-title text-[30px]">¡Repaso terminado!</h2>
          <p className="text-ink-2">
            {done.length} errores corregidos · {first} a la primera · {mastered} dominados.
          </p>
          <button type="button" onClick={() => { setIndex(0); setDone([]); router.refresh(); }} className="btn-primary px-5">
            Otra ronda
          </button>
        </section>
      </div>
    );
  }

  const revealed = result?.correction && !passed;

  return (
    <div className="space-y-5">
      {header}
      <section className="note-ink p-3">
        <p className="flex items-center gap-2 text-sm font-bold">
          <Sparkles className="size-4" aria-hidden="true" /> {pending} {pending === 1 ? "error pendiente" : "errores pendientes"} · se dominan con {masterAfter} aciertos seguidos a la primera
        </p>
      </section>
      <p className="text-sm font-semibold text-ink-2">
        Error {index + 1} de {items.length} · {ERROR_CATEGORY_LABELS[item.category] ?? item.category}
      </p>

      <article key={item.id} aria-label="Error para corregir" className="sheet animate-pop space-y-4 p-5">
        <div>
          <p className="hand text-lg">Antes dijiste</p>
          <p className="mt-1 text-xl font-bold text-ink-2 line-through decoration-pen decoration-[3px]" lang="en" data-testid="error-original">
            {item.original}
          </p>
        </div>

        {mode === "elige" && item.options && !passed ? (
          <fieldset className="space-y-2">
            <legend className="mb-2 font-bold">¿Cuál es la forma correcta?</legend>
            {item.options.map((o) => (
              <button key={o} type="button" disabled={loading} onClick={() => void check(o)} className="block min-h-12 w-full rounded-[4px_10px_5px_9px] border-2 border-line bg-card px-4 py-3 text-left text-lg font-bold transition-colors hover:bg-warn-soft" lang="en">
                {o}
              </button>
            ))}
          </fieldset>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void check(text);
            }}
            className="space-y-2"
          >
            <label htmlFor="correccion" className="font-bold">
              Escríbelo bien
            </label>
            <input
              id="correccion"
              value={text}
              readOnly={passed}
              onChange={(e) => setText(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              lang="en"
              className={`field text-lg ${passed ? "!border-ok" : result ? "!border-bad" : ""}`}
            />
            {!passed && (
              <button type="submit" disabled={!text.trim() || loading} className="btn-primary w-full">
                <Send className="size-5" aria-hidden="true" /> {attempt > 1 ? "Comprobar de nuevo" : "Comprobar"}
              </button>
            )}
          </form>
        )}
      </article>

      <div aria-live="polite" className="space-y-3">
        {message && <ScoldBanner ok={passed} message={message} severity={severity} />}
        {result && (
          <div className="sheet space-y-1 p-4 text-sm">
            <p>💡 {result.explanation}</p>
            {revealed && (
              <p className="font-semibold">
                Se escribe: <span lang="en">«{result.correction}»</span>. Ahora escríbelo tú.
              </p>
            )}
            {passed && result.correction && (
              <button type="button" onClick={() => void speak(result.correction!, ttsRate)} className="flex min-h-11 items-center gap-1 font-bold underline underline-offset-4">
                <Volume2 className="size-4" aria-hidden="true" /> <span lang="en">{result.correction}</span>
              </button>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="note-bad p-3 font-semibold">
            {error}
          </p>
        )}
        {passed && (
          <button type="button" onClick={next} autoFocus className="btn-primary w-full">
            {index + 1 < items.length ? "Siguiente error" : "Ver resultado"}
          </button>
        )}
      </div>
    </div>
  );
}
