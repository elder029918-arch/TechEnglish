import Link from "next/link";
import { Suspense } from "react";
import { Check, Lock, Play, RotateCcw, Star } from "lucide-react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { UNITS } from "@/lib/beginner/curriculum";
import type { Lesson } from "@/lib/beginner/curriculum/types";
import { PASS_PCT } from "@/lib/beginner/player";
import { isUnlocked, nextLessonId, totalStars, type Done } from "@/lib/beginner/progress";
import { loadDone } from "@/lib/beginner/save";

type RowState = "done" | "next" | "open" | "locked";

function Stars({ n }: { n: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${n} de 3 estrellas`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} aria-hidden="true" className={`size-4 ${i <= n ? "fill-yellow text-yellow" : "text-rule"}`} />
      ))}
    </span>
  );
}

function LessonRow({ lesson, state, done, start }: { lesson: Lesson; state: RowState; done: Done; start: number | null }) {
  const progress = done[lesson.id];
  const title = lesson.isTest ? "Prueba de la unidad" : `Lección ${lesson.index}: ${lesson.title}`;
  const icon =
    state === "done" ? <Check className="size-5" aria-hidden="true" /> : state === "next" ? <Play className="size-5" aria-hidden="true" /> : state === "open" ? <RotateCcw className="size-5" aria-hidden="true" /> : <Lock className="size-5" aria-hidden="true" />;
  const badge = `grid size-10 shrink-0 place-items-center rounded-full border-2 ${state === "done" ? "border-ok bg-ok text-on-ok" : state === "next" ? "border-line bg-yellow text-[#14213d]" : "border-dashed border-rule"}`;

  if (state === "locked") {
    return (
      <li className="flex min-h-14 items-center gap-3 py-2 text-ink-2">
        <span className={badge}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="sr-only">Bloqueada: </span>
          {title}
        </span>
      </li>
    );
  }
  const note = lesson.isTest && progress && progress.bestPct < PASS_PCT ? `Tu mejor resultado: ${progress.bestPct} %. Necesitas ${PASS_PCT} %.` : state === "open" && !progress ? (lesson.unit < (start ?? 1) ? "Para repasar" : "Lección nueva") : null;
  return (
    <li>
      <Link href={`/principiante/${lesson.id}`} aria-current={state === "next" ? "step" : undefined} className={`flex min-h-14 items-center gap-3 py-2 ${state === "next" ? "highlighter font-black" : "font-semibold"}`}>
        <span className={badge}>{icon}</span>
        <span className="min-w-0 flex-1">
          {title}
          {note && <span className="block text-sm font-normal text-ink-2">{note}</span>}
        </span>
        {state === "done" && progress && <Stars n={progress.stars} />}
        {state === "next" && <span className="tag">Sigue</span>}
      </Link>
    </li>
  );
}

async function PrincipianteContent() {
  const profile = await requireProfile();
  const done = await loadDone(profile.id);
  const start = profile.pathStartUnit;
  const next = nextLessonId(done, start);
  const nextUnit = next ? Number(next.slice(1, 3)) : null;
  const finished = next === null;

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="display-title text-[40px]">Camino principiante</h1>
        <p className="hand -rotate-1 text-[20px] leading-tight">{finished ? "¡Llegaste al final del camino!" : `Vas en la unidad ${nextUnit} de ${UNITS.length}.`}</p>
        <p className="flex items-center gap-1.5 font-bold">
          <Star className="size-5 fill-yellow text-yellow" aria-hidden="true" /> {totalStars(done)} estrellas
        </p>
      </header>

      {finished && (
        <div className="note-ok space-y-3 p-4">
          <h2 className="display-title text-[28px]">¡Terminaste el camino!</h2>
          <p>Ya puedes practicar en todas las secciones. También puedes repasar cualquier lección de abajo.</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/practicar" className="btn-primary">
              Ir a Practicar
            </Link>
            <Link href="/evaluacion/completa" className="btn-secondary">
              Hacer la evaluación completa
            </Link>
          </div>
        </div>
      )}

      <ol className="space-y-4">
        {UNITS.map((u) => {
          const open = isUnlocked(u.lessons[0].id, done, start);
          const current = u.number === nextUnit;
          return (
            <li key={u.number} className="sheet space-y-2 p-4" aria-labelledby={`unidad-${u.number}`}>
              <div className="flex items-center gap-3">
                <span className={`display-title grid size-14 shrink-0 place-items-center text-[40px] ${current ? "highlighter" : ""}`} aria-hidden="true">
                  {u.number}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`unidad-${u.number}`} className="display-title text-[26px] leading-tight">
                    <span className="sr-only">Unidad {u.number}: </span>
                    {u.title}
                  </h2>
                  <p className="text-sm text-ink-2">{u.topicEs}</p>
                </div>
                <span className="tag shrink-0">{u.level}</span>
              </div>
              {open ? (
                <ul className="ruled">
                  {u.lessons.map((l) => {
                    const isDone = l.isTest ? (done[l.id]?.bestPct ?? 0) >= PASS_PCT : Boolean(done[l.id]);
                    const state: RowState = isDone ? "done" : l.id === next ? "next" : isUnlocked(l.id, done, start) ? "open" : "locked";
                    return <LessonRow key={l.id} lesson={l} state={state} done={done} start={start} />;
                  })}
                </ul>
              ) : (
                <p className="flex items-center gap-2 text-ink-2">
                  <Lock className="size-4" aria-hidden="true" />
                  <span>Bloqueada. Se abre al aprobar la prueba de la unidad {u.number - 1}.</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function PrincipiantePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PrincipianteContent />
    </Suspense>
  );
}
