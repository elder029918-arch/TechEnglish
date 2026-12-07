import { Lightbulb, Sparkles } from "lucide-react";
import type { Severity } from "@/lib/coach/persona";
import type { TextFeedback } from "@/lib/coach/textFeedback";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { wordDiff } from "@/lib/text/diff";
import { ScoldBanner } from "./ScoldBanner";

export type TextResult = TextFeedback & { acceptable: boolean; words: number };

/** Corrección de un texto largo: regaño, versión corregida marcada, errores, contenido, consejos y respuesta modelo. */
export function TextFeedbackCard({ text, feedback, severity, showModel }: { text: string; feedback: TextResult; severity: Severity; showModel: boolean }) {
  const diff = feedback.errors.length ? wordDiff(text, feedback.corrected || text) : [];
  return (
    <article aria-label="Corrección del coach" className="space-y-3 rounded-3xl bg-card p-4 shadow-soft">
      <ScoldBanner ok={feedback.acceptable} message={feedback.scold} severity={severity} />

      {feedback.content && (
        <p className="text-sm">
          <span className="font-bold">Contenido:</span> {feedback.content}
        </p>
      )}

      {diff.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-ink-2">Versión corregida</h3>
          <p className="leading-relaxed whitespace-pre-line">
            {diff.map((t, i) =>
              t.type === "same" ? (
                <span key={i}>{t.text} </span>
              ) : t.type === "add" ? (
                <ins key={i} className="mr-1 rounded bg-ok-soft px-1 font-bold text-ok-ink no-underline">
                  <span className="sr-only">(añade) </span>
                  {t.text}
                </ins>
              ) : (
                <del key={i} className="mr-1 rounded bg-bad-soft px-1 text-bad-ink">
                  <span className="sr-only">(quita) </span>
                  {t.text}
                </del>
              ),
            )}
          </p>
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

      {feedback.tips.length > 0 && (
        <ul className="space-y-1 rounded-2xl bg-warn-soft p-3 text-sm text-warn-ink" aria-label="Consejos">
          {feedback.tips.map((t, i) => (
            <li key={i} className="flex gap-2">
              <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
      )}

      {showModel && feedback.model_answer && (
        <div className="rounded-2xl bg-brand-soft p-3">
          <h3 className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-brand">
            <Sparkles className="size-3.5" aria-hidden="true" /> Respuesta modelo
          </h3>
          <p className="whitespace-pre-line">{feedback.model_answer}</p>
        </div>
      )}
    </article>
  );
}
