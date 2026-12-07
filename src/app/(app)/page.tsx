import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ChevronRight, Flame, Zap } from "lucide-react";
import { SkillLevels } from "@/components/SkillLevels";
import { ModuleIcon } from "@/components/ModuleIcon";
import { ProgressRing } from "@/components/ProgressRing";
import { requireProfile } from "@/lib/auth/user";
import { getDashboardData, getSkillLevels } from "@/lib/dashboard";
import { getTodayXp } from "@/lib/progress/todayXp";
import { moduleByHref } from "@/lib/modules";
import { MODULE_HREF, MODULE_TITLE } from "@/lib/plan/plan";
import { getTodayPlan } from "@/lib/plan/today";
import { formatMinutes } from "@/lib/progress/shift";
import { goalFor, LEVEL_INFO } from "@/lib/levels";
import { redirect } from "next/navigation";

const QUICK = ["/reto", "/repaso", "/conversacion", "/vocabulario"];

async function HoyContent() {
  const profile = await requireProfile();
  // Primero se mide el nivel real; el plan arranca desde ahí.
  if (!profile.placedAt) redirect("/evaluacion");
  const [{ summary: s, shift, learnedWords }, { next }, xp, skills] = await Promise.all([getDashboardData(profile), getTodayPlan(profile), getTodayXp(profile), getSkillLevels(profile)]);
  const xpPct = Math.min(100, Math.round((xp.xp / xp.goal) * 100));
  const atRisk = s.streak > 0 && s.todayMinutes === 0 && xp.xp === 0;
  const left = Math.max(0, profile.dailyGoalMinutes - s.todayMinutes);

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">¡Hola{profile.displayName ? `, ${profile.displayName}` : ""}! 👋</h1>
          <p className="text-sm text-ink-2">
            Turno de {shift} · {left ? `te faltan ${formatMinutes(left)} para tu meta` : "¡meta del día cumplida!"}
          </p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-warn-soft px-3 py-1.5 text-sm font-bold text-warn-ink" aria-label={`Racha de ${s.streak} días`}>
          <Flame className="size-4 text-warn" aria-hidden="true" />
          {s.streak}
        </span>
      </header>

      {atRisk && (
        <Link href="/reto" className="flex items-center gap-3 rounded-3xl border-2 border-warn bg-warn-soft p-4 text-warn-ink">
          <AlertTriangle className="size-6 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">¡Tu racha de {s.streak} {s.streak === 1 ? "día" : "días"} está en peligro!</span>
            <span className="block text-sm">Haz un reto de 60 segundos para salvarla.</span>
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      )}

      <section aria-labelledby="xp-titulo" className="rounded-3xl bg-card p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 id="xp-titulo" className="flex items-center gap-1.5 font-bold">
            <Zap className="size-5 text-warn" aria-hidden="true" /> XP de hoy
          </h2>
          <span className="font-extrabold" data-testid="xp-hoy">
            {xp.xp} / {xp.goal} XP
          </span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-bg" role="progressbar" aria-label="Meta diaria de XP" aria-valuenow={xpPct} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full rounded-full transition-all ${xpPct >= 100 ? "bg-ok" : "bg-brand"}`} style={{ width: `${xpPct}%` }} />
        </div>
        <p className="mt-1.5 text-sm text-ink-2">
          {xpPct >= 100 ? "¡Meta de XP cumplida! Cada acierto extra suma a tu progreso." : "Acierto a la primera = 10 XP · después de un regaño = 5 XP."}
        </p>
      </section>

      <section aria-labelledby="hoy-titulo" className="bg-hero relative overflow-hidden rounded-3xl p-5 text-white shadow-brand">
        <span aria-hidden="true" className="absolute -top-12 -right-12 size-44 rounded-full bg-white/10" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 id="hoy-titulo" className="text-sm font-semibold text-white/90">Estudiado hoy</h2>
            <p className="text-[30px] font-extrabold tracking-tight">{formatMinutes(s.todayMinutes)}</p>
            <p className="text-sm text-white/90">de {formatMinutes(profile.dailyGoalMinutes)} · mañana y tarde</p>
            <ul className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full bg-white/20 px-3 py-1">🔥 {s.streak} {s.streak === 1 ? "día" : "días"}</li>
              <li className="rounded-full bg-white/20 px-3 py-1">📚 {learnedWords} palabras</li>
            </ul>
          </div>
          <ProgressRing
            percent={s.goalPercent}
            size={100}
            stroke={11}
            color="#ffffff"
            track="rgb(255 255 255 / 0.25)"
            label={`${s.goalPercent}% de la meta diaria`}
          >
            <span>
              <span className="block text-xl font-extrabold">{s.goalPercent}%</span>
              <span className="block text-[10px] font-semibold text-white/85">de la meta</span>
            </span>
          </ProgressRing>
        </div>
      </section>

      <section aria-labelledby="nivel-titulo" className="rounded-3xl bg-card p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 id="nivel-titulo" className="font-bold">Tu nivel</h2>
          <span className="text-sm text-ink-2">Meta: {goalFor(profile.level)}</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <span className="text-3xl font-extrabold text-brand">{profile.level}</span>
          <p className="text-sm text-ink-2">{LEVEL_INFO[profile.level].name}. El examen semanal medirá tu avance y ajustará tu plan.</p>
        </div>
        <div className="mt-3">
          <SkillLevels skills={skills} />
        </div>
      </section>

      <section aria-labelledby="siguiente-titulo" className="space-y-3">
        <h2 id="siguiente-titulo" className="font-bold">Siguiente en tu plan</h2>
        {next ? (
          <Link href={MODULE_HREF[next.module]} className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
              <ModuleIcon name={moduleByHref(MODULE_HREF[next.module])?.icon ?? "plan"} className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{MODULE_TITLE[next.module]}</span>
              <span className="block text-sm text-ink-2">
                Turno de {next.shift} · {next.minutes - next.done} min pendientes{next.reason ? ` · ${next.reason}` : ""}
              </span>
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white">
              <ChevronRight className="size-5" aria-hidden="true" />
            </span>
          </Link>
        ) : (
          <p className="flex items-center gap-2 rounded-3xl bg-ok-soft p-4 font-bold text-ok-ink">
            <CheckCircle2 className="size-5" aria-hidden="true" /> ¡Terminaste el plan de hoy!
          </p>
        )}
        <Link href="/plan" className="block text-center text-sm font-semibold text-brand">
          Ver el plan completo
        </Link>
      </section>

      <nav aria-label="Accesos rápidos">
        <ul className="grid grid-cols-4 gap-3">
          {QUICK.map((href) => {
            const m = moduleByHref(href)!;
            return (
              <li key={href}>
                <Link href={href} className="flex flex-col items-center gap-1.5 text-xs font-semibold">
                  <span className="grid size-14 place-items-center rounded-2xl bg-card text-brand shadow-soft transition-transform active:scale-90">
                    <ModuleIcon name={m.icon} className="size-6" />
                  </span>
                  {m.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

// Suspense propio: en la navegación entre pestañas el layout no se vuelve a renderizar,
// así que su Suspense no cubre esta página.
export default function HoyPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HoyContent />
    </Suspense>
  );
}
