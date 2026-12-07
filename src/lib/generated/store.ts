import "server-only";
import type { Prisma, Profile } from "@/generated/prisma/client";
import { generateStructured, isMockAi } from "@/lib/ai";
import type { Scenario } from "@/lib/conversation/scenarios";
import { prisma } from "@/lib/db";
import { inFocus, topicFor, type Focus, type Topic } from "@/lib/focus";
import type { ListeningSentence } from "@/lib/listening/bank";
import { levelIndex, type Level } from "@/lib/levels";
import type { ReadingText } from "@/lib/reading/texts";
import type { WritingTask } from "@/lib/writing/tasks";
import { mockGenerate } from "./mock";
import { buildGenPrompt, GEN_SCHEMAS, isUsable, normalizeListening, normalizeReading, type GenData, type GenKind } from "./schemas";

/** Prefijo de los ids de contenido generado. */
export const GEN_PREFIX = "gen-";
const WRITING_MIN_WORDS = [15, 25, 40, 60, 80];

interface Row {
  id: string;
  level: Level;
  focus: Focus;
  data: Prisma.JsonValue;
}

const topicOf = (r: Row): Topic => (r.focus === "GENERAL" ? "general" : "it");
const isGen = (id: string) => id.startsWith(GEN_PREFIX);
/** El uuid de la fila a partir del id público (para frases: gen-<uuid>-<n>). */
const rowId = (id: string) => id.slice(GEN_PREFIX.length, GEN_PREFIX.length + 36);
const UUID = /^[0-9a-f-]{36}$/i;

function toSentences(r: Row): ListeningSentence[] {
  const d = r.data as unknown as GenData["LISTENING"];
  return d.sentences.map((s, i) => ({ id: `${GEN_PREFIX}${r.id}-${i}`, level: r.level, marked: s.marked, es: s.es, topic: topicOf(r) }));
}

function toReading(r: Row): ReadingText {
  const d = r.data as unknown as GenData["READING"];
  return {
    id: GEN_PREFIX + r.id,
    level: r.level,
    kind: d.kind,
    title: d.title,
    paragraphs: d.paragraphs,
    glossary: d.glossary,
    questions: d.questions.map((q) => ({ q: q.q, options: [q.correct, q.wrong[0], q.wrong[1], q.wrong[2]], explain: q.explain })),
    topic: topicOf(r),
  };
}

function toWriting(r: Row): WritingTask {
  const d = r.data as unknown as GenData["WRITING"];
  return { id: GEN_PREFIX + r.id, level: r.level, ...d, minWords: WRITING_MIN_WORDS[levelIndex(r.level)], topic: topicOf(r) };
}

function toScenario(r: Row): Scenario {
  const d = r.data as unknown as GenData["SCENARIO"];
  const general = topicOf(r) === "general";
  return {
    id: GEN_PREFIX + r.id,
    level: r.level,
    title: d.title,
    summary: d.summary,
    customer: d.customer,
    problem: d.problem,
    opener: d.opener,
    tips: d.tips,
    topic: topicOf(r),
    ...(general ? { studentRole: d.studentRole, partnerRole: d.partnerRole, partnerLabel: d.partnerLabel } : {}),
  };
}

const MAPPERS = { LISTENING: toSentences, READING: toReading, WRITING: toWriting, SCENARIO: toScenario } as const;
type Mapped = { LISTENING: ListeningSentence[]; READING: ReadingText; WRITING: WritingTask; SCENARIO: Scenario };

async function rows(userId: string, kind: GenKind, focus?: Focus): Promise<Row[]> {
  const all = (await prisma.generatedContent.findMany({
    where: { userId, kind },
    orderBy: { createdAt: "asc" },
    select: { id: true, level: true, focus: true, data: true },
  })) as Row[];
  return focus ? all.filter((r) => inFocus(topicOf(r), focus)) : all;
}

/** Todo lo generado de un tipo para el usuario (filtrado por enfoque si se indica). */
export async function generated<K extends GenKind>(userId: string, kind: K, focus?: Focus): Promise<Mapped[K][]> {
  return (await rows(userId, kind, focus)).map((r) => (MAPPERS[kind] as (r: Row) => Mapped[K])(r));
}

export async function generatedSentences(userId: string, focus?: Focus): Promise<ListeningSentence[]> {
  return (await generated(userId, "LISTENING", focus)).flat();
}

async function findRow(userId: string, kind: GenKind, id: string): Promise<Row | null> {
  if (!isGen(id) || !UUID.test(rowId(id))) return null;
  return (await prisma.generatedContent.findFirst({
    where: { id: rowId(id), userId, kind },
    select: { id: true, level: true, focus: true, data: true },
  })) as Row | null;
}

/** Busca primero en el banco fijo y luego en lo generado por este usuario. */
export async function findWriting(userId: string, id: string, fixed: (id: string) => WritingTask | undefined) {
  const r = fixed(id) ?? (await findRow(userId, "WRITING", id));
  return r && "data" in r ? toWriting(r) : (r ?? undefined);
}
export async function findReading(userId: string, id: string, fixed: (id: string) => ReadingText | undefined) {
  const r = fixed(id) ?? (await findRow(userId, "READING", id));
  return r && "data" in r ? toReading(r) : (r ?? undefined);
}
export async function findScenario(userId: string, id: string, fixed: (id: string) => Scenario | undefined) {
  const r = fixed(id) ?? (await findRow(userId, "SCENARIO", id));
  return r && "data" in r ? toScenario(r) : (r ?? undefined);
}
export async function findSentence(userId: string, id: string, fixed: (id: string) => ListeningSentence | undefined) {
  const f = fixed(id);
  if (f) return f;
  const r = await findRow(userId, "LISTENING", id);
  return r ? toSentences(r).find((s) => s.id === id) : undefined;
}

/** Títulos o frases ya existentes, para pedirle a la IA que no los repita. */
function avoidList(kind: GenKind, existing: Row[], fixedTitles: string[]): string[] {
  const gen = existing.flatMap((r) => {
    const d = r.data as Record<string, unknown>;
    if (kind === "LISTENING") return (d.sentences as { marked: string }[]).map((s) => s.marked.replace(/[[\]]/g, ""));
    return [String(d.title ?? "")];
  });
  return [...gen.reverse(), ...fixedTitles].filter(Boolean);
}

export class GenerationError extends Error {}

/** Genera contenido nuevo con IA para el nivel y enfoque del usuario y lo guarda. Devuelve el id público. */
export async function createGenerated(profile: Profile, kind: GenKind, fixedTitles: string[] = []): Promise<string> {
  const existing = await rows(profile.id, kind);
  const topic = topicFor(profile.focus, existing.length);
  const level = profile.level as Level;
  let data: GenData[GenKind];
  if (isMockAi()) {
    data = mockGenerate(kind, topic, existing.length);
  } else {
    data = await generateStructured({
      system: buildGenPrompt(kind, level, topic, avoidList(kind, existing.filter((r) => r.level === level), fixedTitles)),
      user: `Create it now for level ${level}.`,
      schema: GEN_SCHEMAS[kind],
      maxTokens: 6000,
    });
  }
  if (kind === "LISTENING") data = normalizeListening(data as GenData["LISTENING"]);
  if (kind === "READING") data = normalizeReading(data as GenData["READING"]);
  if (!isUsable(kind, data)) throw new GenerationError("La IA devolvió contenido incompleto. Inténtalo de nuevo.");
  const row = await prisma.generatedContent.create({
    data: { userId: profile.id, kind, level, focus: topic === "general" ? "GENERAL" : "IT", data: data as unknown as Prisma.InputJsonValue },
    select: { id: true },
  });
  return kind === "LISTENING" ? `${GEN_PREFIX}${row.id}-0` : GEN_PREFIX + row.id;
}
