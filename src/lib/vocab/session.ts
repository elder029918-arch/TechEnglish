import "server-only";
import type { Profile } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { localDayKey } from "@/lib/progress/streak";
import { generateStructured, isMockAi } from "@/lib/ai";
import { topicFor } from "@/lib/focus";
import { mockVocab } from "@/lib/generated/mock";
import { normalizeVocab, VOCAB_PROMPT, vocabGenSchema } from "@/lib/generated/schemas";
import type { Level } from "@/lib/levels";
import { clozeExample, deckFor, pickNewEntries, type DeckEntry } from "./deck";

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

async function generateWords(profile: Profile, have: string[]): Promise<DeckEntry[]> {
  const level = profile.level as Level;
  const topic = topicFor(profile.focus, have.length);
  try {
    const raw = isMockAi()
      ? mockVocab(topic, have.length)
      : await generateStructured({ system: VOCAB_PROMPT(level, topic, have), user: `Create the 15 flashcards for level ${level}.`, schema: vocabGenSchema, maxTokens: 4000 });
    return normalizeVocab(raw, new Set(have.map((t) => t.toLowerCase()))).map((w) => ({ ...w, term: w.term.trim(), level, topic }));
  } catch (error) {
    console.error("vocab/generate", error);
    return [];
  }
}

/** Prepara la sesión de hoy: introduce las palabras nuevas que tocan y devuelve las vencidas. */
export async function getVocabSession(profile: Profile, now: Date = new Date()) {
  const today = localDayKey(now, profile.timeZone);
  const existing = await prisma.card.findMany({ where: { userId: profile.id }, select: { term: true, createdAt: true } });
  const createdToday = existing.filter((c) => localDayKey(c.createdAt, profile.timeZone) === today).length;
  const needed = NEW_PER_DAY - createdToday;
  const fresh = pickNewEntries(profile.level, existing.map((c) => c.term), needed, deckFor(profile.focus));
  // Mazo agotado: la IA crea palabras nuevas de tu nivel para que nunca te quedes sin vocabulario.
  if (needed > 0 && fresh.length < needed) fresh.push(...(await generateWords(profile, existing.map((c) => c.term))).slice(0, needed - fresh.length));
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
