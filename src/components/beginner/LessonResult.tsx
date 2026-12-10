import Link from "next/link";
import { Star, Zap } from "lucide-react";
import type { Lesson } from "@/lib/beginner/curriculum/types";
import { PASS_PCT } from "@/lib/beginner/player";
import { Confetti } from "./Confetti";

export interface SaveSummary {
  stars: number;
  pct: number;
  passed: boolean | null;
  xp: number;
  nextLessonId: string | null;
  unitUnlocked: number | null;
  graduated: boolean;
}

/** Pantalla final: estrellas, XP y adónde ir. En la prueba de unidad, aprobada o «Inténtalo otra vez». */
export function LessonResult({ lesson, summary, onRetry }: { lesson: Lesson; summary: SaveSummary; onRetry: () => void }) {
  const failedTest = lesson.isTest && summary.passed === false;
  return (
    <section data-testid="resultado-leccion" aria-labelledby="resultado-titulo" className="sheet space-y-5 p-5 text-center">
      {!failedTest && <Confetti />}
      <div>
        <p className="hand text-[22px]">{lesson.isTest ? (failedTest ? "Casi lo logras." : "¡Aprobaste!") : "¡Lección terminada!"}</p>
        <h2 id="resultado-titulo" className="display-title text-[38px]">
          {failedTest ? "Inténtalo otra vez" : lesson.isTest ? "¡Prueba aprobada!" : "¡Muy bien!"}
        </h2>
      </div>

      <div>
        <div className="flex justify-center gap-1" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <Star key={n} className={`size-12 ${n <= summary.stars ? "fill-yellow text-yellow" : "text-rule"}`} />
          ))}
        </div>
        <p data-testid="estrellas" className="mt-1 text-lg font-bold">
          {summary.stars} de 3 estrellas
        </p>
      </div>

      {lesson.isTest && (
        <p className="text-lg">
          Acertaste <strong>{summary.pct} %</strong> a la primera. {failedTest ? `Necesitas ${PASS_PCT} % para pasar a la siguiente unidad.` : "¡Pasaste de unidad!"}
        </p>
      )}

      <p className="font-display inline-flex items-center gap-1.5 rounded-[4px_12px_5px_11px] border-2 border-yellow bg-bar px-4 py-2 text-2xl leading-none font-black text-on-bar">
        <Zap className="size-5 text-yellow" aria-hidden="true" /> +{summary.xp} XP
      </p>

      {summary.unitUnlocked && <p className="note-ok p-3 font-bold">¡Se abrió la unidad {summary.unitUnlocked}!</p>}

      {summary.graduated && (
        <div className="note-ok space-y-3 p-4 text-left">
          <h3 className="display-title text-[30px]">¡Terminaste el camino!</h3>
          <p>Ya sabes inglés para empezar el nivel A2. Ahora puedes practicar en todas las secciones de la app.</p>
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

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        {failedTest && (
          <button type="button" onClick={onRetry} className="btn-primary">
            Intentar otra vez
          </button>
        )}
        {!failedTest && summary.nextLessonId && !summary.graduated && (
          <Link href={`/principiante/${summary.nextLessonId}`} className="btn-primary">
            Siguiente lección
          </Link>
        )}
        <Link href="/principiante" className={failedTest || summary.nextLessonId ? "btn-secondary" : "btn-primary"}>
          Volver al camino
        </Link>
      </div>
    </section>
  );
}
