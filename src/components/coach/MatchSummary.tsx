import type { ReactNode } from "react";
import { RedPenText } from "./RedPen";

/** Una frase que el DT corrigió durante la llamada (una por turno). */
export interface Fix {
  turn: number;
  said: string;
  corrected: string;
  /** La forma correcta del primer error, para la nota del DT. */
  focus?: string;
}

export interface MatchStats {
  turns: number;
  errors: number;
  minutes: number;
  good: number;
  yellow: number;
  red: number;
  xp: number;
}

function dtLine(stats: MatchStats, fixes: Fix[]): string {
  if (stats.red > 0) return "Hubo rojas. Repasa esos errores antes del próximo partido.";
  const focus = fixes.find((f) => f.focus)?.focus;
  if (stats.yellow > 0) return focus ? `Bien jugado. Ojo con «${focus}».` : "Bien jugado. Ojo con esos detalles.";
  return "Partido limpio. Así se juega.";
}

/** «Final del partido»: resumen de la llamada con tarjetas, XP y lo que corrigió el DT. */
export function MatchSummary({ partner, stats, fixes, actions }: { partner: boolean; stats: MatchStats; fixes: Fix[]; actions: ReactNode }) {
  return (
    <section aria-labelledby="fin" className="space-y-4">
      <div>
        <h2 id="fin">
          <span className="display-title block text-[40px]">Final del partido</span>
          <span className="block text-sm font-bold text-ink-2">{partner ? "Conversación terminada" : "Llamada terminada"}</span>
        </h2>
        <p className="hand mt-1 -rotate-1 text-[22px] leading-tight">{dtLine(stats, fixes)}</p>
      </div>

      <dl className="grid grid-cols-3 gap-2.5">
        <div className="sheet flex flex-col-reverse items-center justify-center gap-1 px-1 py-2.5 text-center">
          <dt className="text-[13px] leading-tight font-bold">frases bien</dt>
          <dd className="font-display text-[42px] leading-none font-black text-pitch">{stats.good}</dd>
        </div>
        <div className="sheet flex flex-col-reverse items-center justify-center gap-1 px-1 py-2.5 text-center">
          <dt className="text-[13px] leading-tight font-bold">amarillas</dt>
          <dd className="font-display flex items-center gap-1 text-[42px] leading-none font-black">
            <span aria-hidden="true" className="inline-block h-[22px] w-4 rounded-[3px] bg-[#ffcc00] ring-1 ring-[#14213d]/40" />
            {stats.yellow}
          </dd>
        </div>
        <div className="sheet flex flex-col-reverse items-center justify-center gap-1 px-1 py-2.5 text-center">
          <dt className="text-[13px] leading-tight font-bold">rojas</dt>
          <dd className="font-display flex items-center gap-1 text-[42px] leading-none font-black">
            <span aria-hidden="true" className="inline-block h-[22px] w-4 rounded-[3px] bg-[#d7262c]" />
            {stats.red}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {stats.xp > 0 ? (
          <span
            className="stamp-in font-display inline-block rounded-md border-[3px] border-pitch px-3 py-0.5 text-[26px] leading-tight font-black text-pitch"
            style={{ "--tilt": "-8deg" } as React.CSSProperties}
          >
            +{stats.xp} XP
          </span>
        ) : (
          <span />
        )}
        <dl className="flex gap-4 text-sm text-ink-2">
          <div><dt className="inline">Turnos </dt><dd className="inline font-bold text-ink">{stats.turns}</dd></div>
          <div><dt className="inline">Errores </dt><dd className="inline font-bold text-ink">{stats.errors}</dd></div>
          <div><dt className="inline">Minutos </dt><dd className="inline font-bold text-ink">{stats.minutes}</dd></div>
        </dl>
      </div>

      {fixes.length > 0 && (
        <div>
          <h3 className="display-title text-[26px]">Lo que corrigió el DT</h3>
          <ul className="ruled mt-1">
            {fixes.map((f) => (
              <li key={f.turn} className="pt-6 pb-2.5 text-[18px]" lang="en">
                <RedPenText said={f.said} corrected={f.corrected} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {actions}
    </section>
  );
}
