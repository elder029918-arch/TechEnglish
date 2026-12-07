import { z } from "zod";
import type { CefrLevel } from "@/generated/prisma/enums";
import type { Scenario } from "./scenarios";

/** Ideas de qué responder cuando el estudiante no sabe qué decir (y la traducción de la última frase). */
export const suggestSchema = z.object({
  translation: z.string().describe("Spanish translation of the other person's LAST line."),
  suggestions: z
    .array(
      z.object({
        en: z.string().describe("A reply the student could say next, in English."),
        es: z.string().describe("Its meaning in Spanish."),
      }),
    )
    .min(1)
    .max(4),
});
export type Suggestions = z.infer<typeof suggestSchema>;

export const suggestRequestSchema = z.object({
  scenarioId: z.string().min(1).max(60),
  history: z.array(z.object({ role: z.enum(["customer", "agent"]), text: z.string().min(1).max(600) })).max(40),
});

export function buildSuggestPrompt(scenario: Scenario, level: CefrLevel, easy: boolean, history: { role: "customer" | "agent"; text: string }[]): { system: string; user: string } {
  const general = scenario.topic === "general";
  const [them, me] = general ? ["Other person", "Student"] : ["Customer", "Agent"];
  const lines = [`${them}: ${scenario.opener}`, ...history.map((h) => `${h.role === "customer" ? them : me}: ${h.text}`)];
  const style = easy
    ? "very short and simple (A1 beginner): 3–8 words, basic words, present simple"
    : `natural and correct for level ${level}${general ? "" : ", polite and professional like a support agent"}`;
  return {
    system: `You help a Spanish speaker practice English in a role-play. The student is ${general ? scenario.studentRole : "an IT support agent"}; the other person is ${general ? scenario.partnerRole : "a customer"}. Situation: ${scenario.problem}
Give 3 different good replies the student could say NEXT to the other person's last line, each ${style}. They must fit the conversation and move it forward (for example: answer the question, ask a useful question, offer help). Also translate the other person's last line into Spanish (Latin American).`,
    user: `Conversation so far:\n${lines.join("\n")}\n\nWhat could the student say next?`,
  };
}

/** Sugerencias falsas para las pruebas automáticas (AI_MOCK=1). */
export function mockSuggestions(): Suggestions {
  return {
    translation: "Traducción de prueba.",
    suggestions: [
      { en: "Could you tell me more about the problem?", es: "¿Me puede contar más sobre el problema?" },
      { en: "Let me check that for you.", es: "Déjeme revisarlo." },
      { en: "When did it start?", es: "¿Cuándo empezó?" },
    ],
  };
}
