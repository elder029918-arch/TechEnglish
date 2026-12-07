import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { localDayKey } from "@/lib/progress/streak";
import { clozeExample, pickNewEntries } from "./deck";

/** Palabras nuevas por día. */
export const NEW_PER_DAY = 15;
/** Máximo de tarjetas por sesión (repasos vencidos + nuevas). */
export const SESSION_LIMIT = 60;

export interface SessionCard {
  id: string;
  term: string;
  meaningEs: string;
  example: string;
  cloze: string;
  category: string;
  level: string;
  isNew: boolean;
  /** Estado SM-2 actual, para mostrar el intervalo de cada botón. */
  easiness: number;
  interval: number;
  repetitions: number;
  lapses: number;
}

/** Prepara la sesión de hoy: introduce las palabras nuevas que tocan y devuelve las vencidas. */
export async function getVocabSession(profile: Profile, now: Date = new Date()) {
  const today = localDayKey(now, profile.timeZone);
  const existing = await prisma.card.findMany({ where: { userId: profile.id }, select: { term: true, createdAt: true } });
  const createdToday = existing.filter((c) => localDayKey(c.createdAt, profile.timeZone) === today).length;
  const fresh = pickNewEntries(profile.level, existing.map((c) => c.term), NEW_PER_DAY - createdToday);
  if (fresh.length) {
    await prisma.card.createMany({
      // Vencen escalonadas por milisegundos para conservar el orden del mazo.
      data: fresh.map((d, i) => ({
        userId: profile.id,
        term: d.term,
        meaningEs: d.meaningEs,
        example: d.example,
        category: d.category,
        level: d.level,
        dueAt: new Date(now.getTime() - (fresh.length - i)),
      })),
      skipDuplicates: true,
    });
  }

  const [due, dueTotal, learned, total] = await Promise.all([
    prisma.card.findMany({ where: { userId: profile.id, dueAt: { lte: now } }, orderBy: [{ repetitions: "desc" }, { dueAt: "asc" }], take: SESSION_LIMIT }),
    prisma.card.count({ where: { userId: profile.id, dueAt: { lte: now } } }),
    prisma.card.count({ where: { userId: profile.id, repetitions: { gte: 3 } } }),
    prisma.card.count({ where: { userId: profile.id } }),
  ]);

  const cards: SessionCard[] = due.map((c) => ({
    id: c.id,
    term: c.term,
    meaningEs: c.meaningEs,
    example: c.example,
    cloze: clozeExample(c.example, c.term),
    category: c.category,
    level: c.level,
    isNew: c.repetitions === 0 && c.lapses === 0,
    easiness: c.easiness,
    interval: c.interval,
    repetitions: c.repetitions,
    lapses: c.lapses,
  }));
  return { cards, stats: { due: dueTotal, learned, total, newToday: createdToday + fresh.length } };
}
