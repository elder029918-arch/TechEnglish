import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { Flame, Gauge, Timer } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import { requireProfile } from "@/lib/auth/user";
import { SkillLevels } from "@/components/SkillLevels";
import { getDashboardData, getProgressDetails, getSkillLevels } from "@/lib/dashboard";
import { SKILL_LABELS, SKILLS } from "@/lib/exam/scoring";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { goalFor, LEVEL_INFO, levelPercent } from "@/lib/levels";


async function ProgresoContent() {
  const profile = await requireProfile();
  const [{ summary: s, learnedWords, topErrors }, details, skills] = await Promise.all([getDashboardData(profile), getProgressDetails(profile), getSkillLevels(profile)]);
  const lastWeekly = details.exams.find((e) => e.kind === "WEEKLY" && e.skills);
  const maxModule = Math.max(1, ...details.moduleMinutes.map((m) => m.minutes));
  const maxDay = Math.max(1, ...s.last7Days.map((d) => d.minutes));
  const pct = levelPercent(profile.level);
  const goal = goalFor(profile.level);

  return (
    <div className="space-y-5">
      <h1 className="text-[26px] font-extrabold tracking-tight">Mi progreso</h1>

      <section aria-labelledby="nivel" className="flex items-center gap-5 rounded-3xl bg-card p-5 shadow-soft">
        <ProgressRing percent={pct} label={`${pct}% del camino de A1 a C1`} size={100}>
          <span className="text-xl font-extrabold">{pct}%</span>
        </ProgressRing>
        <div>
          <h2 id="nivel" className="text-sm text-ink-2">Nivel estimado</h2>
          <p className="text-3xl font-extrabold text-brand">{profile.level}</p>
          <p className="text-sm text-ink-2">{LEVEL_INFO[profile.level].name}. Tu meta: {goal}. Se recalcula con cada examen semanal.</p>
        </div>
      </section>

      <section aria-labelledby="habilidades" className="space-y-3 rounded-3xl bg-card p-4 shadow-soft">
        <h2 id="habilidades" className="font-bold">Nivel por habilidad</h2>
        <SkillLevels skills={skills} />
        <p className="text-xs text-ink-2">Según tus aciertos a la primera de los últimos 30 días y tu último examen. ↑ = fuerte, ↓ = por reforzar.</p>
      </section>

      <dl className="grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-card p-3 shadow-soft">
          <dt className="text-xs text-ink-2">Racha</dt>
          <dd className="flex items-center gap-1 text-lg font-extrabold"><Flame className="size-4 text-warn" aria-hidden="true" />{s.streak} d</dd>
        </div>
        <div className="rounded-3xl bg-card p-3 shadow-soft">
          <dt className="text-xs text-ink-2">Semana</dt>
          <dd className="flex items-center gap-1 text-lg font-extrabold"><Timer className="size-4 text-brand" aria-hidden="true" />{Math.round((s.weekMinutes / 60) * 10) / 10} h</dd>
        </div>
        <div className="rounded-3xl bg-card p-3 shadow-soft">
          <dt className="text-xs text-ink-2">Palabras</dt>
          <dd className="text-lg font-extrabold">📚 {learnedWords}</dd>
        </div>
      </dl>

      <section aria-labelledby="semana" className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="semana" className="font-bold">Últimos 7 días</h2>
        <table className="mt-3 w-full">
          <caption className="sr-only">Minutos estudiados por día</caption>
          <tbody>
            {s.last7Days.map((d) => (
              <tr key={d.day}>
                <th scope="row" className="w-20 py-1 text-left text-sm font-medium text-ink-2">
                  {new Date(`${d.day}T12:00:00Z`).toLocaleDateString("es", { weekday: "short", day: "numeric", timeZone: "UTC" })}
                </th>
                <td className="py-1">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-edge">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand to-sky" style={{ width: `${(d.minutes / maxDay) * 100}%` }} />
                    </div>
                    <span className="w-14 text-right text-sm font-semibold">{d.minutes} min</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="modulos" className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="modulos" className="font-bold">Tiempo por módulo (7 días)</h2>
        {details.moduleMinutes.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">Aún no hay tiempo registrado esta semana.</p>
        ) : (
          <table className="mt-3 w-full">
            <caption className="sr-only">Minutos por módulo en los últimos 7 días</caption>
            <tbody>
              {details.moduleMinutes.map((m) => (
                <tr key={m.module}>
                  <th scope="row" className="w-28 py-1 text-left text-sm font-medium text-ink-2">{m.name}</th>
                  <td className="py-1">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-edge">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${(m.minutes / maxModule) * 100}%` }} />
                      </div>
                      <span className="w-14 text-right text-sm font-semibold">{m.minutes} min</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section aria-labelledby="precision" className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="precision" className="font-bold">Aciertos a la primera (30 días)</h2>
        {details.accuracy.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">Practica algún módulo para ver tu precisión.</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {details.accuracy.map((a) => (
              <li key={a.module} className={`rounded-2xl p-3 ${a.pct < 50 ? "bg-bad-soft text-bad-ink" : a.pct < 75 ? "bg-warn-soft text-warn-ink" : "bg-ok-soft text-ok-ink"}`}>
                <span className="block text-sm font-semibold">{a.name}</span>
                <span className="block text-xl font-extrabold">{a.pct}%</span>
                <span className="block text-xs opacity-80">{a.total} ejercicios</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="examenes" className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="examenes" className="font-bold">Exámenes</h2>
        {lastWeekly?.skills && (
          <ul className="mt-3 space-y-2" aria-label="Último examen semanal por habilidad">
            {SKILLS.map((k) => (
              <li key={k} className="flex items-center gap-3">
                <span className="w-24 text-sm">{SKILL_LABELS[k]}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-edge" role="img" aria-label={`${SKILL_LABELS[k]}: ${lastWeekly.skills![k] ?? 0}%`}>
                  <div className="h-full rounded-full bg-brand" style={{ width: `${lastWeekly.skills![k] ?? 0}%` }} />
                </div>
                <span className="w-10 text-right text-sm font-semibold">{lastWeekly.skills![k] ?? 0}%</span>
              </li>
            ))}
          </ul>
        )}
        {details.exams.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">Todavía no hay exámenes.</p>
        ) : (
          <ul className="mt-3 divide-y divide-edge">
            {details.exams.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                <span>
                  {e.kind === "PLACEMENT" ? "Evaluación inicial" : e.kind === "FULL" ? "Evaluación completa" : "Examen semanal"} · {e.date.toLocaleDateString("es", { day: "numeric", month: "short" })}
                </span>
                <span className="font-bold">
                  {e.level}
                  {e.overall !== null ? ` · ${e.overall}%` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="errores" className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="errores" className="font-bold">Errores que más repites</h2>
        {topErrors.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">
            Todavía no hay errores registrados. Cuando practiques llamadas o escritura, aquí verás en qué fallas más.
          </p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {topErrors.map((e, i) => (
              <li key={e.category} className={`rounded-full px-3 py-1 text-sm font-bold ${i === 0 ? "bg-bad-soft text-bad-ink" : "bg-warn-soft text-warn-ink"}`}>
                {ERROR_CATEGORY_LABELS[e.category] ?? e.category} · {e.count}
              </li>
            ))}
          </ul>
        )}
        {details.recentErrors.length > 0 && (
          <ul className="mt-4 space-y-2" aria-label="Errores recientes">
            {details.recentErrors.map((e) => (
              <li key={e.id} className="rounded-2xl border border-edge p-3 text-sm">
                <span className="text-xs font-bold text-ink-2">{e.moduleName} · {ERROR_CATEGORY_LABELS[e.category] ?? e.category}</span>
                <p className="mt-1">
                  <span className="text-bad-ink line-through">{e.original}</span> → <strong className="text-ok-ink">{e.correction}</strong>
                </p>
                <p className="text-ink-2">{e.explanation}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link href="/evaluacion/completa" className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft active:scale-[0.98]">
        <Gauge className="size-5 shrink-0 text-brand" aria-hidden="true" />
        <span>
          <span className="block font-semibold">¿Cuál es mi nivel real? Evaluación completa</span>
          <span className="block text-sm text-ink-2">Adaptativa, con escucha, lectura, hablar y escribir. No cambia tu plan si no quieres.</span>
        </span>
      </Link>
    </div>
  );
}

// Suspense propio: en la navegación entre pestañas el layout no se vuelve a renderizar,
// así que su Suspense no cubre esta página.
export default function ProgresoPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProgresoContent />
    </Suspense>
  );
}
