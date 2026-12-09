import { CheckCircle2 } from "lucide-react";
import type { Severity } from "@/lib/coach/persona";

/** Tamaño de la letra del DT según la severidad: suave susurra, duro grita. */
const SIZE: Record<Severity, string> = {
  SUAVE: "text-[20px]",
  FIRME: "text-[23px]",
  DURO: "text-[26px] !font-bold",
};

/** Regaño (a mano, en rojo) o felicitación (verde). */
export function ScoldBanner({ ok, message, severity }: { ok: boolean; message: string; severity: Severity }) {
  if (ok) {
    return (
      <p role="status" className="note-ok animate-pop flex items-start gap-2 p-3 font-bold">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
    );
  }
  return (
    <p role="alert" className={`hand animate-shake -rotate-1 leading-[1.15] ${SIZE[severity]}`}>
      {message}
    </p>
  );
}
