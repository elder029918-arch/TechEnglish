"use client";

import { CheckCircle2, Snail, Sparkles, Volume2, XCircle } from "lucide-react";
import { speak } from "@/lib/speech";
import type { Severity } from "@/lib/coach/persona";
import type { TurnFeedback } from "@/lib/conversation/feedback";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { wordDiff } from "@/lib/text/diff";

const SCOLD_STYLE: Record<Severity, string> = {
  SUAVE: "bg-warn-soft text-warn-ink",
  FIRME: "bg-bad-soft text-bad-ink",
  DURO: "bg-bad text-white",
};

/** Resultado de un turno: transcripción, versión corregida, errores en español y versión natural. */
/** Botones para escuchar una frase normal o despacio. */
function Listen({ text, rate, label }: { text: string; rate: number; label: string }) {
  return (
    <span className="mt-1.5 flex flex-wrap gap-2">
      <button type="button" onClick={() => void speak(text, Math.min(rate, 0.9))} className="flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand" aria-label={`Escuchar ${label}`}>
        <Volume2 className="size-3.5" aria-hidden="true" /> Escuchar
      </button>
      <button type="button" onClick={() => void speak(text, 0.6)} className="flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand" aria-label={`Escuchar ${label} despacio`}>
        <Snail className="size-3.5" aria-hidden="true" /> Despacio
      </button>
    </span>
  );
}

export function FeedbackCard({ said, feedback, severity, ttsRate = 1 }: { said: string; feedback: TurnFeedback; severity: Severity; ttsRate?: number }) {
  const ok = feedback.acceptable;
  const diff = wordDiff(said, feedback.corrected || said);

  return (
    <article aria-label="Corrección del coach" className="space-y-3 rounded-3xl bg-card p-4 shadow-soft">
      <p
        role={ok ? "status" : "alert"}
        className={`flex items-start gap-2 rounded-2xl p-3 font-bold ${ok ? "animate-pop bg-ok-soft text-ok-ink" : `animate-shake ${SCOLD_STYLE[severity]}`}`}
      >
        {ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
        <span>{feedback.scold}</span>
      </p>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wide text-ink-2">Dijiste</h3>
        <p className="italic">«{said}»</p>
      </div>

      {feedback.errors.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-ink-2">Versión corregida</h3>
          <p className="leading-relaxed">
            {diff.map((t, i) =>
              t.type === "same" ? (
                <span key={i}>{t.text} </span>
              ) : t.type === "add" ? (
                <ins key={i} className="rounded bg-ok-soft px-1 font-bold text-ok-ink no-underline">
                  <span className="sr-only">(añade) </span>{t.text}
                </ins>
              ) : (
                <del key={i} className="mr-1 rounded bg-bad-soft px-1 text-bad-ink">
                  <span className="sr-only">(quita) </span>{t.text}
                </del>
              ),
            )}
          </p>
          <Listen text={feedback.corrected} rate={ttsRate} label="la corrección" />
        </div>
      )}

      {feedback.errors.length > 0 && (
        <ul className="space-y-2" aria-label="Errores">
          {feedback.errors.map((e, i) => (
            <li key={i} className="rounded-2xl border border-edge p-3">
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">{ERROR_CATEGORY_LABELS[e.category] ?? e.category}</span>
              <p className="mt-1.5">
                <span className="text-bad-ink line-through">{e.original}</span> → <strong className="text-ok-ink">{e.correction}</strong>
              </p>
              <p className="text-sm text-ink-2">{e.explanation}</p>
            </li>
          ))}
        </ul>
      )}

      {feedback.natural && feedback.natural !== said && (
        <div className="rounded-2xl bg-brand-soft p-3">
          <h3 className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-brand">
            <Sparkles className="size-3.5" aria-hidden="true" /> Más natural
          </h3>
          <p>{feedback.natural}</p>
          <Listen text={feedback.natural} rate={ttsRate} label="la versión natural" />
          <p className="mt-1 text-xs text-ink-2">También vale: si lo dices así, cuenta como correcto.</p>
        </div>
      )}
    </article>
  );
}
