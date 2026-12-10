"use client";

/** Opciones de un ejercicio: radios grandes (≥ 44 px) que se pueden usar con teclado. */
export function Choice({
  name,
  options,
  value,
  onChange,
  locked,
  correct,
  big = false,
  lang,
  columns = 1,
}: {
  name: string;
  options: string[];
  value: number | null;
  onChange: (i: number) => void;
  /** Después de comprobar: no se puede cambiar. */
  locked: boolean;
  /** Índice de la respuesta correcta, solo cuando ya se comprobó. */
  correct: number | null;
  big?: boolean;
  lang?: string;
  columns?: 1 | 2;
}) {
  return (
    <div role="radiogroup" className={`grid gap-2 ${columns === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
      {options.map((o, i) => {
        const chosen = value === i;
        const state =
          correct === null ? (chosen ? "border-line bg-warn-soft" : "border-dashed border-rule") : i === correct ? "border-ok bg-ok-soft text-ok-ink" : chosen ? "border-bad bg-bad-soft text-bad-ink" : "border-dashed border-rule opacity-70";
        return (
          <label
            key={`${o}-${i}`}
            className={`flex min-h-14 cursor-pointer items-center justify-center gap-3 rounded-hand-sm border-2 p-3 text-center transition-colors focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink ${big ? "text-5xl" : "text-lg font-bold"} ${state}`}
          >
            <input type="radio" name={name} value={i} checked={chosen} disabled={locked} onChange={() => onChange(i)} className="sr-only" />
            <span lang={lang} className="leading-tight">
              {o}
            </span>
          </label>
        );
      })}
    </div>
  );
}
