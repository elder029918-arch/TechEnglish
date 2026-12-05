import Link from "next/link";
import { DayMeter } from "@/components/DayMeter";
import { requireProfile } from "@/lib/auth/user";
import { getDashboardData } from "@/lib/dashboard";
import { ERROR_CATEGORY_LABELS } from "@/lib/errorCategories";
import { MODULES } from "@/lib/modules";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const { summary: s, learnedWords, topErrors: errorGroups } = await getDashboardData(profile);
  const maxDay = Math.max(1, ...s.last7Days.map((d) => d.minutes));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Panel</h1>

      <DayMeter minutes={s.todayMinutes} goal={profile.dailyGoalMinutes} />

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-rule bg-rule">
        <div className="bg-panel p-3 sm:p-4">
          <dt className="text-sm text-ink-soft sm:text-base">Racha</dt>
          <dd className="text-xl font-bold sm:text-2xl">{s.streak} {s.streak === 1 ? "día" : "días"}</dd>
        </div>
        <div className="bg-panel p-3 sm:p-4">
          <dt className="text-sm text-ink-soft sm:text-base">Esta semana</dt>
          <dd className="text-xl font-bold sm:text-2xl">{Math.round((s.weekMinutes / 60) * 10) / 10} h</dd>
        </div>
        <div className="bg-panel p-3 sm:p-4">
          <dt className="text-sm text-ink-soft sm:text-base">Palabras aprendidas</dt>
          <dd className="text-xl font-bold sm:text-2xl">{learnedWords}</dd>
        </div>
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="semana-titulo" className="rounded-lg border border-rule bg-panel p-5">
          <h2 id="semana-titulo" className="text-xl font-bold">Últimos 7 días</h2>
          <table className="mt-3 w-full text-left">
            <caption className="sr-only">Minutos estudiados por día</caption>
            <tbody>
              {s.last7Days.map((d) => (
                <tr key={d.day}>
                  <th scope="row" className="w-28 py-1 pr-3 font-normal text-ink-soft">
                    {new Date(`${d.day}T12:00:00Z`).toLocaleDateString("es", { weekday: "short", day: "numeric", timeZone: "UTC" })}
                  </th>
                  <td className="py-1">
                    <div className="flex items-center gap-2">
                      <div className="h-3 rounded-sm bg-line" style={{ width: `${(d.minutes / maxDay) * 80}%` }} aria-hidden="true" />
                      <span className="text-sm">{d.minutes} min</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="errores-titulo" className="rounded-lg border border-rule bg-panel p-5">
          <h2 id="errores-titulo" className="text-xl font-bold">Errores que más repites</h2>
          {errorGroups.length === 0 ? (
            <p className="mt-3 text-ink-soft">
              Aún no hay errores registrados. Empieza una conversación o un ejercicio de escritura y aquí verás en qué fallas más.
            </p>
          ) : (
            <ol className="mt-3 space-y-1">
              {errorGroups.map((g) => (
                <li key={g.category} className="flex justify-between border-b border-paper py-1">
                  <span>{ERROR_CATEGORY_LABELS[g.category] ?? g.category}</span>
                  <span className="font-semibold">{g.count}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section aria-labelledby="modulos-titulo">
        <h2 id="modulos-titulo" className="text-xl font-bold">Módulos</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="block h-full rounded-md border border-rule bg-panel p-4 hover:border-line">
                <span className="font-semibold">{m.title}</span>
                <span className="block text-sm text-ink-soft">{m.summary}</span>
                {!m.ready && <span className="mt-2 block text-sm text-alert">Llega en la etapa {m.stage}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
