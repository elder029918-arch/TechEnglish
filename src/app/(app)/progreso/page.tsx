import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { Flame, Timer } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import { requireProfile } from "@/lib/auth/user";
import { getDashboardData } from "@/lib/dashboard";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { goalFor, LEVEL_INFO, levelPercent } from "@/lib/levels";


async function ProgresoContent() {
  const profile = await requireProfile();
  const { summary: s, learnedWords, topErrors } = await getDashboardData(profile);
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
      </section>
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
