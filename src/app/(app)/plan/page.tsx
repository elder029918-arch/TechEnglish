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
      <section aria-labelledby={`turno-${s}`} className="space-y-1">
        <h2 id={`turno-${s}`} className="display-title flex items-center gap-2 text-[28px]">
          <Icon className="size-6 text-ink-2" aria-hidden="true" /> {s === "mañana" ? "Mañana" : "Tarde"} · {formatMinutes(mins)}
          {shift === s && <span aria-hidden="true" className="hand text-[20px] font-normal">¡ahora!</span>}
          {shift === s && <span className="sr-only">Ahora</span>}
        </h2>
        <ul className="ruled">
          {blocks.map((b) => {
            const icon = moduleByHref(MODULE_HREF[b.module])?.icon ?? "plan";
            const bp = Math.round((b.done / b.minutes) * 100);
            const isNext = next?.id === b.id;
            return (
              <li key={b.id}>
                <Link
                  href={MODULE_HREF[b.module]}
                  className={`flex min-h-14 items-center gap-3 px-1 py-3 transition-transform active:scale-[0.99] ${isNext ? "highlighter" : ""}`}
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-hand-sm border-2 ${b.complete ? "border-ok bg-ok-soft text-ok-ink" : "border-line bg-card"}`}>
                    {b.complete ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <ModuleIcon name={icon} className="size-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-bold ${b.complete ? "text-ink-2 line-through decoration-2" : ""}`}>
                      {MODULE_TITLE[b.module]}
                      {b.id.endsWith("-0") ? "" : ` · parte ${Number(b.id.split("-").at(-1)) + 1}`}
                    </span>
                    <span className="block text-sm text-ink-2">
                      {b.done} de {b.minutes} min{b.reason ? ` · ${b.reason}` : ""}
                    </span>
                    <span className="bar-track mt-1.5 block h-2.5" aria-hidden="true">
                      <span className="bar-fill block" style={{ width: `${bp}%` }} />
                    </span>
                  </span>
                  {b.complete && <span className="hand text-[17px]">¡bien!</span>}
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
      <h1 className="display-title text-[36px]">Plan del día</h1>
      <section className="sheet p-4">
        <p className="text-sm font-bold text-ink-2">Avance de hoy</p>
        <p className="font-display text-[44px] leading-none font-black text-pitch">{pct}%</p>
        <p className="mt-1 text-sm text-ink-2">
          {formatMinutes(done)} de {formatMinutes(total)}. El tiempo cuenta solo mientras practicas en cada módulo.
        </p>
        <div className="bar-track mt-3 h-4" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del plan de hoy">
          <div className="bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </section>
      {shift === "noche" && (
        <p className="note-ink flex items-center gap-2 p-3 text-sm">
          <Moon className="size-4" aria-hidden="true" /> Es de noche: si te quedó algo pendiente, termínalo; si no, descansa. Mañana hay plan nuevo.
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
