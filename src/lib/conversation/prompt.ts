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

/** Modo fácil: el personaje habla como a un principiante y el coach solo corrige lo básico. */
const EASY_STYLE =
  "The student is a BEGINNER (easy mode). Speak in very short, very simple sentences (A1): 4–8 words, basic everyday words, present simple, one idea per sentence. Ask simple yes/no or either/or questions.";
const EASY_COACH = `- EASY MODE: report only errors that make the meaning unclear or basic grammar mistakes (verb "to be", missing verb, wrong word). Ignore style, tone, fluency, articles and prepositions unless the meaning changes. Be warm and encouraging.`;

const YOUTH_COACH = `- The student is a teenager (about 10 to 16 years old). Use school and everyday vocabulary (class, homework, friends, family, hobbies, sports), keep a kind and encouraging tone, and say nothing inappropriate for a young learner.`;

/** System prompt estable (se cachea): rol, escenario, nivel y tono de regaño. */
export function buildSystemPrompt(scenario: Scenario, level: CefrLevel, severity: Severity, easy = false, youth = false): string {
  const general = scenario.topic === "general";
  const style = easy ? EASY_STYLE : LEVEL_STYLE[level];
  const intro = general
    ? `You run a speaking-practice app for a Spanish speaker who is learning everyday English (current level ${level}, goal ${goalFor(level)}).
In this role-play the STUDENT is ${scenario.studentRole} and YOU are ${scenario.partnerRole}. At the same time you are the student's English coach.

## Situation
You: ${scenario.customer}
What should happen (guide the conversation there naturally): ${scenario.problem}
Your first line was: "${scenario.opener}"

## In your role
- ${style}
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
- ${style}
- Stay in character, react to what the agent actually said, and keep every reply to 1–3 sentences.
- Cooperate when the agent asks clear questions; if the agent is vague, be a little confused.
- When the problem is solved and the agent closes the call politely, say goodbye and set call_resolved to true.`;
  return `${intro}

## As the coach (for every student turn)
- Evaluate only the student's latest sentence. Judge it as natural spoken English${general ? "" : " from a professional support agent"}.
- This is SPOKEN practice. Never report or mention punctuation, commas, periods, question marks, capital letters, apostrophes or spelling: the student spoke and the speech recognizer adds (or omits) punctuation. Judge only what was SAID: words, grammar and meaning.
- Report PRONUNCIATION only when the transcription shows a word that was clearly misrecognized because of pronunciation (for example "sheet" instead of "seat" when the context makes it obvious).
- Report grammar, verb tense, articles, prepositions, word order, vocabulary and ${general ? "politeness" : "professional tone"}. Do not invent errors; a correct sentence has an empty errors list. Do not report a fragment as an error if your correction is identical.
- Accept any correct, natural way of saying it. Never report an error just because you would phrase it differently: "natural" is an optional suggestion, never a requirement.
- "corrected" keeps the student's words with the minimum fixes (if there are no errors, it is the student's sentence as said). "natural" is how a native speaker would say the same thing.
- All explanations and the "scold" message are in SPANISH. All practice text (corrected, natural, customer_reply) is in ENGLISH.
- If there are errors, the "scold" message must tell the student to repeat the sentence correctly. If there are no errors, leave "scold" empty.
- Vary the "scold" every time: use different opening words and different expressions (do not keep repeating "Te equivocaste otra vez" or the same formula). Mention briefly WHAT to fix.${easy ? `
${EASY_COACH}` : ""}
- "customer_reply" is your next line in the role-play. Always write it as if the student had said the "corrected" sentence.${youth ? `
${YOUTH_COACH}` : ""}

## Coach tone (in Spanish)
${scoldingInstructions(severity)}`;
}

/** Mensaje de usuario del turno: transcripción de la llamada hasta ahora y la frase nueva. */
export function buildTurnMessage(req: Pick<TurnRequest, "history" | "utterance" | "attemptNo" | "inputMode" | "accept" | "prevScold">, opener: string, general = false): string {
  const [them, me] = general ? ["You", "Student"] : ["Customer", "Agent"];
  const lines = [`${them}: ${opener}`, ...req.history.map((h) => `${h.role === "customer" ? them : me}: ${h.text}`)];
  const source = req.inputMode === "voice" ? "voice recognition" : "typed text";
  const retry =
    req.attemptNo >= 3
      ? `\nThis is attempt number ${req.attemptNo} at this same turn. The student has tried several times and may be frustrated: in the scold be calm and encouraging (no shouting, whatever the tone says) and name only the ONE most important fix. Do not report new minor issues; report only real errors a customer would notice.`
      : req.attemptNo > 1
      ? `\nThis is attempt number ${req.attemptNo} at this same turn: the previous attempts had errors. Take that into account in the scold (repeated mistakes deserve a stronger reaction, according to the tone).`
      : "";
  const accepted = req.accept?.filter(Boolean).length
    ? `\nThese versions were already given by the coach and are CORRECT. If the student says one of them (ignoring punctuation, capitalization and small speech-recognition differences), return an empty errors list:\n${req.accept.filter(Boolean).map((a) => `- ${a}`).join("\n")}`
    : "";
  const prev = req.prevScold ? `\nYour previous scold was: "${req.prevScold}". If you scold again, word it completely differently.` : "";
  return `${general ? "Conversation" : "Call transcript"} so far:
${lines.join("\n")}

The student${general ? "" : " (agent)"} now says (${source}):
"""${req.utterance}"""${retry}${accepted}${prev}

Evaluate the student's sentence and continue the ${general ? "conversation" : "call"}.`;
}
