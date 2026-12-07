import { scoldingInstructions, type Severity } from "@/lib/coach/persona";
import { goalFor } from "@/lib/levels";
import type { CefrLevel } from "@/generated/prisma/enums";
import type { Scenario } from "./scenarios";
import type { TurnRequest } from "./feedback";

const LEVEL_STYLE: Record<CefrLevel, string> = {
  A1: "Speak using very short, very simple sentences (A1): basic everyday words, present simple, one idea per sentence. Speak slowly. Repeat or rephrase if the agent seems lost.",
  A2: "Speak using short, simple sentences (A2): common words, present and past simple, one idea per sentence. Speak slowly and clearly.",
  B1: "Speak at B1: everyday expressions, some phrasal verbs, sentences of normal length.",
  B2: "Speak at B2: natural native speed, idioms, polite pressure and follow-up questions.",
  C1: "Speak at C1: fast, natural and nuanced, with idioms, indirect requests and demanding follow-up questions.",
};

/** System prompt estable (se cachea): rol, escenario, nivel y tono de regaño. */
export function buildSystemPrompt(scenario: Scenario, level: CefrLevel, severity: Severity): string {
  const general = scenario.topic === "general";
  const intro = general
    ? `You run a speaking-practice app for a Spanish speaker who is learning everyday English (current level ${level}, goal ${goalFor(level)}).
In this role-play the STUDENT is ${scenario.studentRole} and YOU are ${scenario.partnerRole}. At the same time you are the student's English coach.

## Situation
You: ${scenario.customer}
What should happen (guide the conversation there naturally): ${scenario.problem}
Your first line was: "${scenario.opener}"

## In your role
- ${LEVEL_STYLE[level]}
- Stay in character, react to what the student actually said, and keep every reply to 1–3 sentences.
- Ask natural follow-up questions so the student has to speak.
- When the situation is complete and the student says goodbye politely, say goodbye and set call_resolved to true.`
    : `You run a speaking-practice app for a Spanish-speaking IT support agent who is learning English (current level ${level}, goal ${goalFor(level)}).
In this role-play the STUDENT is the IT support agent and YOU are the customer calling the help desk. At the same time you are the student's English coach.

## Call scenario
Customer: ${scenario.customer}
Real problem (do not reveal it directly; let the agent find it with good questions): ${scenario.problem}
Your first line was: "${scenario.opener}"

## As the customer
- ${LEVEL_STYLE[level]}
- Stay in character, react to what the agent actually said, and keep every reply to 1–3 sentences.
- Cooperate when the agent asks clear questions; if the agent is vague, be a little confused.
- When the problem is solved and the agent closes the call politely, say goodbye and set call_resolved to true.`;
  return `${intro}

## As the coach (for every student turn)
- Evaluate only the student's latest sentence. Judge it as natural spoken English${general ? "" : " from a professional support agent"}.
- If the input came from voice recognition, ignore capitalization and punctuation, and do not report SPELLING errors.
- Report PRONUNCIATION only when the transcription shows a word that was clearly misrecognized because of pronunciation (for example "sheet" instead of "seat" when the context makes it obvious).
- Report grammar, verb tense, articles, prepositions, word order, vocabulary and ${general ? "politeness" : "professional tone"}. Do not invent errors; a correct sentence has an empty errors list. Do not report a fragment as an error if your correction is identical.
- "corrected" keeps the student's words with the minimum fixes. "natural" is how a native speaker would say the same thing.
- All explanations and the "scold" message are in SPANISH. All practice text (corrected, natural, customer_reply) is in ENGLISH.
- If there are errors, the "scold" message must tell the student to repeat the sentence correctly. If there are no errors, leave "scold" empty.
- "customer_reply" is your next line in the role-play. Always write it as if the student had said the "corrected" sentence.

## Coach tone (in Spanish)
${scoldingInstructions(severity)}`;
}

/** Mensaje de usuario del turno: transcripción de la llamada hasta ahora y la frase nueva. */
export function buildTurnMessage(req: Pick<TurnRequest, "history" | "utterance" | "attemptNo" | "inputMode">, opener: string, general = false): string {
  const [them, me] = general ? ["You", "Student"] : ["Customer", "Agent"];
  const lines = [`${them}: ${opener}`, ...req.history.map((h) => `${h.role === "customer" ? them : me}: ${h.text}`)];
  const source = req.inputMode === "voice" ? "voice recognition" : "typed text";
  const retry =
    req.attemptNo > 1
      ? `\nThis is attempt number ${req.attemptNo} at this same turn: the previous attempts had errors. Take that into account in the scold (repeated mistakes deserve a stronger reaction, according to the tone).`
      : "";
  return `${general ? "Conversation" : "Call transcript"} so far:
${lines.join("\n")}

The student${general ? "" : " (agent)"} now says (${source}):
"""${req.utterance}"""${retry}

Evaluate the student's sentence and continue the ${general ? "conversation" : "call"}.`;
}
