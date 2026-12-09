"use client";

import { Snail, Sparkles, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import type { Severity } from "@/lib/coach/persona";
import type { TurnFeedback } from "@/lib/conversation/feedback";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { RedPenSheet } from "@/components/coach/RedPen";
import { RefCard, type CardKind } from "@/components/coach/RefCard";
import { ScoldBanner } from "@/components/coach/ScoldBanner";

/** Botones para escuchar una frase normal o despacio. */
function Listen({ text, rate, label }: { text: string; rate: number; label: string }) {
  return (
    <span className="mt-2 flex flex-wrap gap-2">
      <button type="button" onClick={() => void speak(text, Math.min(rate, 0.9))} className="btn-secondary !min-h-11 !px-3 !py-1 !text-sm" aria-label={`Escuchar ${label}`}>
        <Volume2 className="size-4" aria-hidden="true" /> Escuchar
      </button>
      <button type="button" onClick={() => void speak(text, 0.6)} className="btn-secondary !min-h-11 !px-3 !py-1 !text-sm" aria-label={`Escuchar ${label} despacio`}>
        <Snail className="size-4" aria-hidden="true" /> Despacio
      </button>
    </span>
  );
}

/**
 * Resultado de un turno: tu frase corregida a bolígrafo rojo, el regaño del DT, la tarjeta del árbitro
 * (solo si falló), los errores en español y la versión natural.
 */
export function FeedbackCard({
  said,
  feedback,
  severity,
  ttsRate = 1,
  card = null,
  easy = false,
}: {
  said: string;
  feedback: TurnFeedback;
  severity: Severity;
  ttsRate?: number;
  /** Tarjeta de este intento: amarilla (primer fallo del turno) o roja (los siguientes). Solo presentación. */
  card?: CardKind | null;
  easy?: boolean;
}) {
  const ok = feedback.acceptable;
  const first = feedback.errors[0];
  const detail = first ? `${first.original} → ${first.correction}` : undefined;

  return (
    <article aria-label="Corrección del coach" className="space-y-4">
      <div>
        <h3 className="sr-only">{feedback.errors.length > 0 ? "Tu frase corregida" : "Dijiste"}</h3>
        {feedback.errors.length > 0 ? (
          <RedPenSheet said={said} corrected={feedback.corrected || said} />
        ) : (
          <p className="sheet px-4 py-3 text-[20px] italic" lang="en">«{said}»</p>
        )}
        {feedback.errors.length > 0 && <Listen text={feedback.corrected} rate={ttsRate} label="la corrección" />}
      </div>

      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 pt-2">
          <ScoldBanner ok={ok} message={feedback.scold} severity={severity} />
        </div>
        {!ok && card && (
          <RefCard
            kind={card}
            detail={detail}
            note={card === "roja" ? "Repítela hasta que salga." : easy ? "Con calma, otra vez." : "Otra igual y es roja."}
            className="-mt-1"
          />
        )}
      </div>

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

      {feedback.natural && feedback.natural !== said && (
        <div className="note-ink p-3">
          <h3 className="flex items-center gap-1 font-bold">
            <Sparkles className="size-4 text-pitch" aria-hidden="true" /> Más natural
          </h3>
          <p lang="en">{feedback.natural}</p>
          <Listen text={feedback.natural} rate={ttsRate} label="la versión natural" />
          <p className="mt-2 text-sm text-ink-2">También vale: si lo dices así, cuenta como correcto.</p>
        </div>
      )}
    </article>
  );
}
