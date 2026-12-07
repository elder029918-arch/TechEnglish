import { ArrowDown, ArrowUp } from "lucide-react";
import type { SkillLevel } from "@/lib/progress/skills";

/** Nivel por habilidad: «Escucha B1 · Escritura A2…» con barra de dominio. */
export function SkillLevels({ skills }: { skills: SkillLevel[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Nivel por habilidad">
      {skills.map((s) => (
        <li key={s.key} className="rounded-2xl bg-bg p-3" data-testid={`habilidad-${s.key}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              <span aria-hidden="true">{s.emoji}</span> {s.label}
            </span>
            <span className={`flex items-center gap-0.5 text-lg font-extrabold ${s.trend === "none" ? "text-ink-2" : "text-brand"}`}>
              {s.trend === "up" && <ArrowUp className="size-4 text-ok" aria-label="fuerte" />}
              {s.trend === "down" && <ArrowDown className="size-4 text-bad" aria-label="por reforzar" />}
              {s.level}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card" aria-hidden="true">
            <div className={`h-full rounded-full ${s.trend === "down" ? "bg-bad" : s.trend === "up" ? "bg-ok" : "bg-brand"}`} style={{ width: `${s.score ?? 0}%` }} />
          </div>
          <p className="mt-1 text-xs text-ink-2">{s.score === null ? "Aún sin datos" : `${s.score}% de dominio`}</p>
        </li>
      ))}
    </ul>
  );
}
