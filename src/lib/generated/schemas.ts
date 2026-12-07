import { z } from "zod";
import type { Topic } from "@/lib/focus";
import { goalFor, levelIndex, type Level } from "@/lib/levels";

/** Contenido que la IA genera cuando el banco fijo se queda corto. Se guarda por usuario. */
export const GEN_KINDS = ["LISTENING", "READING", "WRITING", "SCENARIO"] as const;
export type GenKind = (typeof GEN_KINDS)[number];

export const listeningGenSchema = z.object({
  sentences: z
    .array(
      z.object({
        marked: z.string().describe("English sentence with ONE or TWO key words in [square brackets]. No digits: write numbers in words."),
        es: z.string().describe("Traducción natural al español."),
      }),
    )
    .describe("Exactly 10 sentences."),
});

export const readingGenSchema = z.object({
  kind: z.enum(["Artículo de ayuda", "Correo", "Chat"]),
  title: z.string(),
  paragraphs: z.array(z.string()).describe("2 to 4 paragraphs."),
  glossary: z.array(z.object({ term: z.string().describe("A word or phrase copied EXACTLY from the text."), es: z.string().describe("Significado en español.") })).describe("4 to 6 entries."),
  questions: z
    .array(
      z.object({
        q: z.string().describe("Comprehension question in English."),
        correct: z.string().describe("The correct answer."),
        wrong: z.array(z.string()).describe("Exactly 3 plausible but wrong answers."),
        explain: z.string().describe("Explicación breve EN ESPAÑOL de dónde está la respuesta en el texto."),
      }),
    )
    .describe("Exactly 3 questions."),
});

export const writingGenSchema = z.object({
  kind: z.enum(["Ticket", "Correo"]),
  title: z.string().describe("Título corto EN ESPAÑOL."),
  from: z.string().describe("Quién escribe, en español, p. ej. «Laura (vecina)»."),
  message: z.string().describe("The message the student must answer, in English."),
  instruction: z.string().describe("Qué debe escribir el estudiante, EN ESPAÑOL, con 2-3 puntos concretos."),
  phrases: z.array(z.string()).describe("3 or 4 useful English phrases to start."),
});

export const scenarioGenSchema = z.object({
  title: z.string().describe("Título corto EN ESPAÑOL."),
  summary: z.string().describe("Una frase EN ESPAÑOL que explica la situación."),
  studentRole: z.string().describe("The student's role, in English, e.g. 'a customer at a bakery'."),
  partnerRole: z.string().describe("The AI's role, in English, e.g. 'the baker'."),
  partnerLabel: z.string().describe("Etiqueta corta EN ESPAÑOL del otro personaje, p. ej. «Panadero»."),
  customer: z.string().describe("Name and personality of the character the AI plays, in English."),
  problem: z.string().describe("What must happen in the conversation and when it ends, in English, with concrete details (names, prices, times)."),
  opener: z.string().describe("The character's first line, in English."),
  tips: z.array(z.string()).describe("4 useful English phrases for the student."),
});

export const vocabGenSchema = z.object({
  words: z
    .array(
      z.object({
        term: z.string().describe("Word or short phrase in English."),
        meaningEs: z.string().describe("Significado en español."),
        example: z.string().describe("Example sentence that contains the term EXACTLY as written."),
        category: z.string().describe("Categoría corta en español."),
      }),
    )
    .describe("Exactly 15 entries."),
});

export const GEN_SCHEMAS = { LISTENING: listeningGenSchema, READING: readingGenSchema, WRITING: writingGenSchema, SCENARIO: scenarioGenSchema } as const;
export type GenData = { [K in GenKind]: z.infer<(typeof GEN_SCHEMAS)[K]> };
export type VocabGen = z.infer<typeof vocabGenSchema>;

const WHAT: Record<GenKind, Record<Topic, string>> = {
  LISTENING: {
    it: "10 short sentences an IT support agent or a user would say on a support call or chat",
    general: "10 short sentences from everyday life (travel, shopping, food, health, work, family, small talk)",
  },
  READING: {
    it: "a short reading text for IT support: a help-center article, an email between colleagues or a support chat",
    general: "a short everyday reading text: a blog post, a personal email, a news story, a notice or a chat between friends",
  },
  WRITING: {
    it: "a writing task: a customer's IT support ticket or work email the student must answer",
    general: "an everyday writing task: a message or email from a friend, neighbour, landlord, company or school that the student must answer",
  },
  SCENARIO: {
    it: "a spoken role-play where the AI is a customer calling IT support and the student is the support agent (studentRole 'the IT support agent', partnerLabel «Cliente»)",
    general: "a spoken role-play from everyday life (shops, travel, services, appointments, social situations, work) where the student plays themselves",
  },
};

const LENGTH: Record<GenKind, string[]> = {
  LISTENING: ["4 to 7 words each", "6 to 9 words", "8 to 12 words", "10 to 15 words", "12 to 18 words"],
  READING: ["about 70 words in total", "about 110 words", "about 160 words", "about 220 words", "about 280 words"],
  WRITING: ["a 1-2 sentence message", "a 2-3 sentence message", "a 3-4 sentence message", "a 4-5 sentence message", "a 5-6 sentence message"],
  SCENARIO: ["very simple", "simple", "a few complications", "a real problem to negotiate", "a delicate situation that needs diplomacy"],
};

/** System prompt para generar contenido nuevo. */
export function buildGenPrompt(kind: GenKind, level: Level, topic: Topic, avoid: string[]): string {
  const avoidLine = avoid.length ? `\nDo NOT repeat these existing titles or sentences; choose a different situation:\n- ${avoid.slice(0, 40).join("\n- ")}` : "";
  return `You write original practice material for an English-learning app for Spanish speakers.
Create ${WHAT[kind][topic]}.
Learner level: ${level} (CEFR), aiming at ${goalFor(level)}. Use vocabulary and grammar that a ${level} learner can understand, with a little challenge. Length: ${LENGTH[kind][levelIndex(level)]}.
Natural, correct, modern English (American spelling). Realistic names, places and details. Nothing offensive, political or sensitive.
Fields described as EN ESPAÑOL must be written in Spanish; everything else in English.${avoidLine}`;
}

export const VOCAB_PROMPT = (level: Level, topic: Topic, avoid: string[]) =>
  `You write vocabulary flashcards for a Spanish speaker learning English.
Create 15 NEW ${topic === "it" ? "IT support and workplace technology" : "everyday English (daily life, travel, feelings, work, phrasal verbs, idioms)"} words or short phrases for level ${level} (CEFR).
Each example sentence must contain the term exactly as written and be natural.
Do NOT use any of these terms: ${avoid.slice(0, 300).join(", ")}.`;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** Limpia y valida las frases de escucha: corchetes bien formados y sin cifras. */
export function normalizeListening(d: GenData["LISTENING"]): GenData["LISTENING"] {
  const sentences = d.sentences
    .map((s) => ({ marked: clean(s.marked), es: clean(s.es) }))
    .filter((s) => /\[[^\]\[]+\]/.test(s.marked) && !/\d/.test(s.marked) && (s.marked.match(/\[/g) ?? []).length === (s.marked.match(/\]/g) ?? []).length && s.es)
    .slice(0, 10);
  return { sentences };
}

/** Deja solo términos del glosario que aparecen en el texto y preguntas con 3 distractores. */
export function normalizeReading(d: GenData["READING"]): GenData["READING"] {
  const paragraphs = d.paragraphs.map(clean).filter(Boolean);
  const full = paragraphs.join(" ").toLowerCase();
  return {
    ...d,
    title: clean(d.title),
    paragraphs,
    glossary: d.glossary.filter((g) => g.term.trim() && full.includes(g.term.trim().toLowerCase())).map((g) => ({ term: g.term.trim(), es: clean(g.es) })),
    questions: d.questions
      .filter((q) => q.correct.trim() && q.wrong.filter((w) => w.trim()).length >= 3)
      .map((q) => ({ ...q, wrong: q.wrong.filter((w) => w.trim() && w.trim() !== q.correct.trim()).slice(0, 3) }))
      .filter((q) => q.wrong.length === 3)
      .slice(0, 4),
  };
}

export function normalizeVocab(d: VocabGen, have: Set<string>): VocabGen["words"] {
  const seen = new Set(have);
  return d.words.filter((w) => {
    const t = w.term.trim().toLowerCase();
    if (!t || seen.has(t) || !w.example.toLowerCase().includes(t) || t.length > 60) return false;
    seen.add(t);
    return true;
  });
}

/** ¿El contenido generado sirve? (si no, no se guarda). */
export function isUsable(kind: GenKind, d: GenData[GenKind]): boolean {
  switch (kind) {
    case "LISTENING":
      return (d as GenData["LISTENING"]).sentences.length >= 5;
    case "READING": {
      const r = d as GenData["READING"];
      return r.paragraphs.length >= 1 && r.questions.length >= 2;
    }
    case "WRITING": {
      const w = d as GenData["WRITING"];
      return Boolean(w.message.trim() && w.instruction.trim() && w.title.trim());
    }
    case "SCENARIO": {
      const s = d as GenData["SCENARIO"];
      return Boolean(s.opener.trim() && s.problem.trim() && s.title.trim());
    }
  }
}
