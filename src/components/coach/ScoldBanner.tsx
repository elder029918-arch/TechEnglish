import { CheckCircle2, XCircle } from "lucide-react";
import type { Severity } from "@/lib/coach/persona";

const STYLE: Record<Severity, string> = {
  SUAVE: "bg-warn-soft text-warn-ink",
  FIRME: "bg-bad-soft text-bad-ink",
  DURO: "bg-bad text-white",
};

/** Regaño (rojo según severidad) o felicitación (verde). */
export function ScoldBanner({ ok, message, severity }: { ok: boolean; message: string; severity: Severity }) {
  return (
    <p role={ok ? "status" : "alert"} className={`flex items-start gap-2 rounded-2xl p-3 font-bold ${ok ? "animate-pop bg-ok-soft text-ok-ink" : `animate-shake ${STYLE[severity]}`}`}>
      {ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
      <span>{message}</span>
    </p>
  );
}
