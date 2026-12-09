import { ArrowDown, ArrowUp } from "lucide-react";
import type { SkillLevel } from "@/lib/progress/skills";

/** Nivel por habilidad: «Escucha B1 · Escritura A2…» con barra de dominio rayada a mano. */
export function SkillLevels({ skills }: { skills: SkillLevel[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3" aria-label="Nivel por habilidad">
      {skills.map((s) => (
        <li key={s.key} className="rule-b py-2" data-testid={`habilidad-${s.key}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">
              <span aria-hidden="true">{s.emoji}</span> {s.label}
            </span>
            <span className={`font-display flex items-center gap-0.5 text-[26px] leading-none font-black ${s.trend === "none" ? "text-ink-2" : "text-ink"}`}>
              {s.trend === "up" && <ArrowUp className="size-4 text-ok" aria-label="fuerte" />}
              {s.trend === "down" && <ArrowDown className="size-4 text-pen-ink" aria-label="por reforzar" />}
              {s.level}
            </span>
          </div>
          <div className="bar-track mt-1.5 h-3" aria-hidden="true">
            <div className={`bar-fill ${s.trend === "down" ? "bar-bad" : ""}`} style={{ width: `${s.score ?? 0}%` }} />
          </div>
          <p className="mt-1 text-xs text-ink-2">{s.score === null ? "Aún sin datos" : `${s.score}% de dominio`}</p>
        </li>
      ))}
    </ul>
  );
}
