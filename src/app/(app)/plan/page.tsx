import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, Moon, Sun, Sunrise } from "lucide-react";
import { ModuleIcon } from "@/components/ModuleIcon";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { moduleByHref } from "@/lib/modules";
import { MODULE_HREF, MODULE_TITLE, type PlanShift } from "@/lib/plan/plan";
import { getTodayPlan } from "@/lib/plan/today";
import { formatMinutes } from "@/lib/progress/shift";

async function PlanContent() {
  const profile = await requireProfile();
  const { progress, shift, next } = await getTodayPlan(profile);
  const total = progress.reduce((a, b) => a + b.minutes, 0);
  const done = progress.reduce((a, b) => a + b.done, 0);
  const pct = total ? Math.round((done / total) * 100) : 0;

  const section = (s: PlanShift) => {
    const blocks = progress.filter((b) => b.shift === s);
    const mins = blocks.reduce((a, b) => a + b.minutes, 0);
    const Icon = s === "mañana" ? Sunrise : Sun;
    return (
      <section aria-labelledby={`turno-${s}`} className="space-y-3">
        <h2 id={`turno-${s}`} className="flex items-center gap-2 font-bold">
          <Icon className="size-5 text-warn" aria-hidden="true" /> {s === "mañana" ? "Mañana" : "Tarde"} · {formatMinutes(mins)}
          {shift === s && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">Ahora</span>}
        </h2>
        <ul className="space-y-2">
          {blocks.map((b) => {
            const icon = moduleByHref(MODULE_HREF[b.module])?.icon ?? "plan";
            const bp = Math.round((b.done / b.minutes) * 100);
            const isNext = next?.id === b.id;
            return (
              <li key={b.id}>
                <Link
                  href={MODULE_HREF[b.module]}
                  className={`flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98] ${isNext ? "ring-2 ring-brand" : ""}`}
                >
                  <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${b.complete ? "bg-ok-soft text-ok-ink" : "bg-brand-soft text-brand"}`}>
                    {b.complete ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <ModuleIcon name={icon} className="size-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">
                      {MODULE_TITLE[b.module]}
                      {b.id.endsWith("-0") ? "" : ` · parte ${Number(b.id.split("-").at(-1)) + 1}`}
                    </span>
                    <span className="block text-sm text-ink-2">
                      {b.done} de {b.minutes} min{b.reason ? ` · ${b.reason}` : ""}
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-edge" aria-hidden="true">
                      <span className={`block h-full rounded-full ${b.complete ? "bg-ok" : "bg-brand"}`} style={{ width: `${bp}%` }} />
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-ink-2" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    );
  };

  return (
    <div className="space-y-5">
      <h1 className="text-[26px] font-extrabold tracking-tight">Plan del día</h1>
      <section className="bg-hero rounded-3xl p-5 text-white shadow-brand">
        <p className="text-sm font-semibold opacity-90">Avance de hoy</p>
        <p className="text-[28px] font-extrabold">{pct}%</p>
        <p className="text-sm opacity-90">
          {formatMinutes(done)} de {formatMinutes(total)}. El tiempo cuenta solo mientras practicas en cada módulo.
        </p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del plan de hoy">
          <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
        </div>
      </section>
      {shift === "noche" && (
        <p className="flex items-center gap-2 rounded-2xl bg-card p-3 text-sm shadow-soft">
          <Moon className="size-4 text-brand" aria-hidden="true" /> Es de noche: si te quedó algo pendiente, termínalo; si no, descansa. Mañana hay plan nuevo.
        </p>
      )}
      {section("mañana")}
      {section("tarde")}
      <p className="text-sm text-ink-2">El plan se ajusta cada semana con el examen: más tiempo para tus puntos débiles. Puedes cambiar la meta diaria en tu perfil.</p>
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlanContent />
    </Suspense>
  );
}
