import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { xpForAttempt } from "@/lib/progress/xp";
import { lessonById, UNITS } from "./curriculum";
import { PASS_PCT } from "./player";
import { exampleFor, isUnlocked, mergeProgress, nextLessonId, summarize, unitUnlockedBy, type Done, type Result } from "./progress";

export interface SaveBody {
  lessonId: string;
  results: Result[];
  minutes: number;
}

export interface SaveResponse {
  stars: number;
  pct: number;
  passed: boolean | null;
  xp: number;
  nextLessonId: string | null;
  unitUnlocked: number | null;
  graduated: boolean;
}

export type SaveOutcome = { status: 200; body: SaveResponse } | { status: 400 | 403 | 404; body: { error: string } };

/** Lo que el usuario ya hizo en el camino, como mapa por lección. */
export async function loadDone(userId: string): Promise<Done> {
  const rows = await prisma.lessonProgress.findMany({ where: { userId }, select: { lessonId: true, stars: true, bestPct: true } });
  return Object.fromEntries(rows.map((r) => [r.lessonId, { stars: r.stars, bestPct: r.bestPct }]));
}

/** Guarda una lección o prueba terminada: valida, recalcula, y suma XP, minutos, progreso y tarjetas. */
export async function saveLesson(profile: Pick<Profile, "id" | "level" | "pathStartUnit" | "pathGraduatedAt">, body: SaveBody, now = new Date()): Promise<SaveOutcome> {
  const lesson = lessonById(body.lessonId);
  if (!lesson) return { status: 404, body: { error: "Esa lección no existe." } };

  const done = await loadDone(profile.id);
  if (!isUnlocked(lesson.id, done, profile.pathStartUnit)) return { status: 403, body: { error: "Esa lección todavía está bloqueada." } };

  const summary = summarize(lesson, body.results);
  if (!summary.ok) return { status: 400, body: { error: summary.error } };

  const prev = done[lesson.id];
  const merged = mergeProgress(prev, { stars: summary.stars, pct: summary.pct });
  const xp = body.results.reduce((t, r) => t + xpForAttempt({ module: "LESSON", correct: r.correct, attemptNo: r.attemptNo, score: null }), 0);
  const unitUnlocked = unitUnlockedBy(lesson.id, prev, summary.pct);
  const graduated = lesson.id === "u10-test" && summary.pct >= PASS_PCT;
  const unit = UNITS[lesson.unit - 1];

  await prisma.$transaction(async (tx) => {
    await tx.attempt.createMany({
      data: body.results.map((r) => ({ userId: profile.id, module: "LESSON" as const, prompt: r.exerciseId, response: "", correct: r.correct, attemptNo: r.attemptNo })),
    });
    if (body.minutes > 0) await tx.studySession.create({ data: { userId: profile.id, module: "LESSON", minutes: Math.round(body.minutes) } });
    await tx.lessonProgress.upsert({
      where: { userId_lessonId: { userId: profile.id, lessonId: lesson.id } },
      create: { userId: profile.id, lessonId: lesson.id, stars: merged.stars, bestPct: merged.bestPct },
      update: { stars: merged.stars, bestPct: merged.bestPct, attempts: { increment: 1 } },
    });
    // Solo la primera vez que se termina una lección: sus palabras pasan a las Tarjetas (sin duplicar).
    if (!prev && !lesson.isTest) {
      const terms = lesson.learn.flatMap((c) => c.items);
      await tx.card.createMany({
        data: terms.map((t) => ({ userId: profile.id, term: t.en, meaningEs: t.es, example: exampleFor(lesson, t.en), category: unit.title, level: "A1" as const })),
        skipDuplicates: true,
      });
    }
    if (graduated) {
      await tx.profile.update({
        where: { id: profile.id },
        data: { pathGraduatedAt: profile.pathGraduatedAt ?? now, easyMode: false, ...(profile.level === "A1" ? { level: "A2" as const } : {}) },
      });
    }
  });

  const after: Done = { ...done, [lesson.id]: merged };
  return {
    status: 200,
    body: { stars: summary.stars, pct: summary.pct, passed: summary.passed, xp, nextLessonId: nextLessonId(after, profile.pathStartUnit), unitUnlocked, graduated },
  };
}
