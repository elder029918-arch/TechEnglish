import { Lightbulb, Sparkles } from "lucide-react";
import type { Severity } from "@/lib/coach/persona";
import type { TextFeedback } from "@/lib/coach/textFeedback";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { RedPenSheet } from "./RedPen";
import { ScoldBanner } from "./ScoldBanner";

export type TextResult = TextFeedback & { acceptable: boolean; words: number };

/** Corrección de un texto largo: regaño, texto corregido a bolígrafo rojo, errores, contenido, consejos y respuesta modelo. */
export function TextFeedbackCard({ text, feedback, severity, showModel }: { text: string; feedback: TextResult; severity: Severity; showModel: boolean }) {
  return (
    <article aria-label="Corrección del coach" className="space-y-4">
      <ScoldBanner ok={feedback.acceptable} message={feedback.scold} severity={severity} />

      {feedback.content && (
        <p className="text-sm">
          <span className="font-bold">Contenido:</span> {feedback.content}
        </p>
      )}

      {feedback.errors.length > 0 && (
        <div>
          <h3 className="sr-only">Versión corregida</h3>
          <RedPenSheet said={text} corrected={feedback.corrected || text} />
        </div>
      )}

      {feedback.errors.length > 0 && (
        <ul className="ruled" aria-label="Errores">
          {feedback.errors.map((e, i) => (
            <li key={i} className="py-2.5">
              <span className="tag">{ERROR_CATEGORY_LABELS[e.category] ?? e.category}</span>
              <p className="mt-1.5">
                <s className="decoration-pen decoration-2 text-ink-2">{e.original}</s> → <strong className="hand text-[19px] font-bold">{e.correction}</strong>
              </p>
              <p className="text-sm text-ink-2">{e.explanation}</p>
            </li>
          ))}
        </ul>
      )}

      {feedback.tips.length > 0 && (
        <ul className="note-warn space-y-1 p-3 text-sm" aria-label="Consejos">
          {feedback.tips.map((t, i) => (
            <li key={i} className="flex gap-2">
              <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
      )}

      {showModel && feedback.model_answer && (
        <div className="sheet p-3">
          <h3 className="flex items-center gap-1 font-bold">
            <Sparkles className="size-4 text-pitch" aria-hidden="true" /> Respuesta modelo
          </h3>
          <p className="whitespace-pre-line">{feedback.model_answer}</p>
        </div>
      )}
    </article>
  );
}
