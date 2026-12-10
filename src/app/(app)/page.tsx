import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";
import { SkillLevels } from "@/components/SkillLevels";
import { ModuleIcon } from "@/components/ModuleIcon";
import { Scoreboard } from "@/components/Scoreboard";
import { FocusSoundPanel } from "@/components/FocusSound";
import { requireProfile } from "@/lib/auth/user";
import { getDashboardData, getSkillLevels } from "@/lib/dashboard";
import { getTodayXp } from "@/lib/progress/todayXp";
import { moduleByHref } from "@/lib/modules";
import { MODULE_HREF, MODULE_TITLE } from "@/lib/plan/plan";
import { getTodayPlan } from "@/lib/plan/today";
import { formatMinutes } from "@/lib/progress/shift";
import { goalFor, LEVEL_INFO } from "@/lib/levels";
import { dtNote } from "@/lib/dtNotes";
import { redirect } from "next/navigation";

const QUICK = ["/reto", "/repaso", "/conversacion", "/vocabulario"];
/** Jugadas que caben en el inicio; el resto está en «Ver el plan completo». */
const MAX_PLAYS = 6;

async function HoyContent() {
  const profile = await requireProfile();
  // Primero se mide el nivel real; el plan arranca desde ahí.
  if (!profile.placedAt) redirect(profile.onboardedAt ? "/evaluacion" : "/bienvenida");
  const [{ summary: s, shift, learnedWords }, { next, progress, dayKey }, xp, skills] = await Promise.all([getDashboardData(profile), getTodayPlan(profile), getTodayXp(profile), getSkillLevels(profile)]);
  const xpPct = Math.min(100, Math.round((xp.xp / xp.goal) * 100));
  const atRisk = s.streak > 0 && s.todayMinutes === 0 && xp.xp === 0;
  const left = Math.max(0, profile.dailyGoalMinutes - s.todayMinutes);
  const half = shift === "mañana" ? "1.er tiempo" : shift === "tarde" ? "2.º tiempo" : "Tiempo extra";
  const plays = progress.filter((b) => b.shift === (shift === "noche" ? "tarde" : shift)).slice(0, MAX_PLAYS);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="display-title text-[42px]">Hola{profile.displayName ? `, ${profile.displayName}` : ""}.</h1>
        <p className="hand mt-1 -rotate-2 text-[21px] leading-tight">{dtNote(dayKey, { atRisk, goalDone: xpPct >= 100 })}</p>
        <p className="mt-2 text-sm text-ink-2">
          Turno de {shift} · {left ? `te faltan ${formatMinutes(left)} para tu meta` : "¡meta del día cumplida!"}
        </p>
      </header>

      <div className="space-y-2.5 pt-1">
        <Scoreboard xp={xp.xp} goal={xp.goal} streak={s.streak} half={half} />
        <p className="text-sm text-ink-2">
          {xpPct >= 100 ? "¡Meta de XP cumplida! Cada acierto extra suma a tu progreso." : "Acierto a la primera = 10 XP · después de un regaño = 5 XP."}
        </p>
      </div>

      {atRisk && (
        <Link href="/reto" className="note-warn flex items-center gap-3 p-4">
          <AlertTriangle className="size-6 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">¡Tu racha de {s.streak} {s.streak === 1 ? "día" : "días"} está en peligro!</span>
            <span className="block text-sm">Haz un reto de 60 segundos para salvarla.</span>
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      )}

      <section aria-labelledby="siguiente-titulo">
        <h2 id="siguiente-titulo" className="display-title text-[28px]">Jugadas de hoy</h2>
        {plays.length > 0 && (
          <ul className="ruled mt-1">
            {plays.map((b) => {
              const isNext = next?.id === b.id;
              const part = b.id.endsWith("-0") ? "" : ` · parte ${Number(b.id.split("-").at(-1)) + 1}`;
              return (
                <li key={b.id}>
                  <Link
                    href={MODULE_HREF[b.module]}
                    aria-current={isNext ? "step" : undefined}
                    className={`grid min-h-12 grid-cols-[2.75rem_1fr_auto] items-baseline gap-x-1 px-1 py-2.5 ${isNext ? "highlighter" : ""}`}
                  >
                    <span className="font-display text-2xl leading-none font-black text-pitch" aria-hidden="true">{b.minutes}&apos;</span>
                    <span className={`min-w-0 font-bold ${b.complete ? "text-ink-2 line-through decoration-2" : ""}`}>
                      <span className="sr-only">{b.minutes} minutos: </span>
                      {MODULE_TITLE[b.module]}{part}
                      {isNext && (
                        <span className="block text-sm font-normal text-ink-2 no-underline">
                          {b.minutes - b.done} min pendientes{b.reason ? ` · ${b.reason}` : ""}
                        </span>
                      )}
                    </span>
                    <span className="hand text-[17px]">
                      {b.complete ? "¡bien!" : isNext ? "sigue" : ""}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {!next && (
          <p className="note-ok mt-3 flex items-center gap-2 p-4 font-bold">
            <CheckCircle2 className="size-5" aria-hidden="true" /> ¡Terminaste el plan de hoy!
          </p>
        )}
        <Link href="/plan" className="btn-secondary mt-4 w-full">
          Ver el plan completo
        </Link>
      </section>

      <FocusSoundPanel />

      <section aria-labelledby="hoy-titulo" className="sheet p-4">
        <h2 id="hoy-titulo" className="display-title text-[26px]">Estudiado hoy</h2>
        <p className="font-display mt-1 text-[34px] leading-none font-black">{formatMinutes(s.todayMinutes)}</p>
        <p className="mt-1 text-sm text-ink-2">de {formatMinutes(profile.dailyGoalMinutes)} · mañana y tarde</p>
        <div role="img" aria-label={`${s.goalPercent}% de la meta diaria`} className="bar-track mt-3 h-4">
          <div className="bar-fill" style={{ width: `${s.goalPercent}%` }} />
        </div>
        <p className="mt-2 text-sm font-bold">📚 {learnedWords} palabras</p>
      </section>

      <section aria-labelledby="nivel-titulo" className="sheet p-4">
        <div className="flex items-baseline justify-between">
          <h2 id="nivel-titulo" className="display-title text-[26px]">Tu nivel</h2>
          <span className="text-sm text-ink-2">Meta: {goalFor(profile.level)}</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <span className="font-display text-[52px] leading-none font-black text-ink">{profile.level}</span>
          <p className="text-sm text-ink-2">{LEVEL_INFO[profile.level].name}. El examen semanal medirá tu avance y ajustará tu plan.</p>
        </div>
        <div className="mt-3">
          <SkillLevels skills={skills} />
        </div>
      </section>

      <nav aria-label="Accesos rápidos">
        <ul className="grid grid-cols-4 gap-2.5">
          {QUICK.map((href) => {
            const m = moduleByHref(href)!;
            return (
              <li key={href}>
                <Link href={href} className="flex flex-col items-center gap-1.5 text-center text-xs leading-tight font-bold">
                  <span className="sheet grid size-14 place-items-center transition-transform active:scale-90">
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
