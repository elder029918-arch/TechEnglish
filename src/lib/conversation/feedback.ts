import { z } from "zod";
import { canMoveOn, fallbackScold, patienceSeverity, praise, type Severity } from "@/lib/coach/persona";
import { normalizeWord, tokenize, wordDiff } from "@/lib/text/diff";

export const ERROR_CATEGORIES = [
  "GRAMMAR", "VERB_TENSE", "ARTICLES", "PREPOSITIONS", "WORD_ORDER",
  "VOCABULARY", "SPELLING", "PRONUNCIATION", "TONE", "FLUENCY",
] as const;
export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

/** Errores "menores": en modo Suave se tolera uno de estos. */
const MINOR: ReadonlySet<ErrorCategory> = new Set(["TONE", "FLUENCY"]);
const MAX_ERRORS = 6;

/** Lo que Claude devuelve en cada turno (salida estructurada). */
export const turnFeedbackSchema = z.object({
  corrected: z.string().describe("The student's sentence with the minimum corrections needed. Same meaning."),
  natural: z.string().describe("A more natural, professional way a native support agent would say it."),
  errors: z.array(
    z.object({
      category: z.enum(ERROR_CATEGORIES),
      original: z.string().describe("The wrong fragment, exactly as the student said it."),
      correction: z.string().describe("The corrected fragment."),
      explanation: z.string().describe("Explicación breve EN ESPAÑOL de por qué está mal y cómo se dice."),
    }),
  ),
  acceptable: z.boolean().describe("true only if the sentence has no errors a customer would notice."),
  scold: z.string().describe("Mensaje del coach EN ESPAÑOL con el tono indicado. Vacío si no hay errores."),
  customer_reply: z.string().describe("The customer's next line in English (natural spoken style)."),
  call_resolved: z.boolean().describe("true when the problem is solved and the customer is ending the call."),
});
export type TurnFeedback = z.infer<typeof turnFeedbackSchema>;
export type TurnError = TurnFeedback["errors"][number];

/** Petición del cliente web para evaluar un turno. Límites para no gastar tokens sin control. */
export const turnRequestSchema = z.object({
  scenarioId: z.string().min(1).max(60),
  history: z
    .array(z.object({ role: z.enum(["customer", "agent"]), text: z.string().min(1).max(600) }))
    .max(40),
  utterance: z.string().trim().min(1, "Di o escribe algo primero.").max(600, "Máximo 600 caracteres."),
  attemptNo: z.number().int().min(1).max(50),
  inputMode: z.enum(["voice", "text"]).default("text"),
  /** Frases que el coach ya dio como correctas (corrección, versión natural, sugerencias). */
  accept: z.array(z.string().max(600)).max(10).optional(),
  /** Regaño anterior, para que el siguiente no se repita igual. */
  prevScold: z.string().max(600).optional(),
});
export type TurnRequest = z.infer<typeof turnRequestSchema>;

function clean(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** ¿Pasa el turno? Firme/Duro: cero errores. Suave: tolera un error menor. */
export function isAcceptable(errors: TurnError[], severity: Severity): boolean {
  if (errors.length === 0) return true;
  return severity === "SUAVE" && errors.length === 1 && MINOR.has(errors[0].category);
}

/** Solo letras y números: «Hello, Sir.» y «hello sir» son iguales. */
export function plainWords(s: string): string {
  return tokenize(s).map(normalizeWord).filter(Boolean).join(" ");
}

/**
 * ¿Dijo una de las frases que el coach ya dio por buenas? Se ignoran puntuación y mayúsculas,
 * y en frases largas se perdona una palabra mal reconocida por el micrófono.
 */
export function matchesAccepted(said: string, accepted: readonly string[] = []): boolean {
  const a = plainWords(said);
  if (!a) return false;
  return accepted.some((x) => {
    const b = plainWords(x);
    if (!b) return false;
    if (a === b) return true;
    const words = b.split(" ").length;
    const changes = wordDiff(a, b).filter((t) => t.type !== "same").length;
    return words >= 6 && changes <= 2;
  });
}

/** Errores que no aplican a algo dicho en voz alta (puntuación, mayúsculas, ortografía). */
const WRITING_ONLY = /puntuaci|\bcomas?\b|\bpunto\b|mayúscul|signo de|ortograf|apóstrofo|punctuation|capital/i;

export interface NormalizeOptions {
  utterance?: string;
  inputMode?: "voice" | "text";
  accept?: readonly string[];
  easy?: boolean;
}

/**
 * Limpia la respuesta del modelo y aplica las reglas de la app (no las del modelo):
 * se decide si el turno pasa según los errores encontrados y la severidad.
 */
export function normalizeFeedback(raw: TurnFeedback, severity: Severity, attemptNo: number, opts: NormalizeOptions = {}): TurnFeedback {
  const voice = opts.inputMode === "voice";
  const seen = new Set<string>();
  let errors: TurnError[] = [];
  for (const e of raw.errors) {
    const original = clean(e.original);
    const correction = clean(e.correction);
    if (!original && !correction) continue;
    // Solo cambia puntuación o mayúsculas: no es un error al hablar (ni importa en una conversación).
    if (plainWords(original) === plainWords(correction)) continue;
    if (voice && (e.category === "SPELLING" || WRITING_ONLY.test(e.explanation))) continue;
    const key = `${original.toLowerCase()}→${correction.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    errors.push({ category: e.category, original, correction, explanation: clean(e.explanation) });
    if (errors.length === MAX_ERRORS) break;
  }
  // Si repite la corrección, la versión natural o una sugerencia, está bien: no se corrige otra vez.
  if (opts.utterance && matchesAccepted(opts.utterance, opts.accept)) errors = [];
  const acceptable = opts.easy ? errors.length <= 1 : isAcceptable(errors, patienceSeverity(severity, attemptNo));
  const scold = acceptable
    ? errors.length
      ? `${praise(attemptNo)} Solo un detalle: mira la corrección.`
      : praise(attemptNo)
    : clean(raw.scold) || fallbackScold(severity, errors.length, attemptNo);
  let corrected = clean(raw.corrected);
  // Sin errores reales, la «corrección» es lo que dijo (no se muestran cambios de puntuación).
  if (!errors.length && opts.utterance) corrected = clean(opts.utterance);
  return {
    corrected,
    natural: clean(raw.natural),
    errors,
    acceptable,
    scold,
    customer_reply: clean(raw.customer_reply),
    call_resolved: acceptable && raw.call_resolved,
  };
}

export type NextStep =
  | { kind: "advance"; resolved: boolean; forgiven?: boolean }
  | { kind: "retry"; attemptNo: number; canSkip: boolean };

/** Desde este intento basta con decirlo «casi bien» (un solo error) para seguir. */
export const NEAR_AFTER = 4;
/** En este intento la conversación sigue sola con la versión corregida (el error queda en el repaso). */
export const AUTO_CONTINUE = 5;
export const EASY_AUTO_CONTINUE = 3;

/** Tras evaluar: avanzar la llamada o repetir. `canSkip` según el máximo de intentos (0 = nunca). */
export function nextStep(fb: Pick<TurnFeedback, "acceptable" | "call_resolved" | "errors">, attemptNo: number, maxAttempts: number, easy = false): NextStep {
  if (fb.acceptable) return { kind: "advance", resolved: fb.call_resolved };
  const near = attemptNo >= NEAR_AFTER && fb.errors.length <= 1;
  if (near || attemptNo >= (easy ? EASY_AUTO_CONTINUE : AUTO_CONTINUE)) return { kind: "advance", resolved: false, forgiven: true };
  return { kind: "retry", attemptNo: attemptNo + 1, canSkip: canMoveOn(attemptNo, maxAttempts) };
}

/** Minutos de estudio de una llamada: redondeo hacia arriba, mínimo 1, máximo 120. */
export function callMinutes(startedAtMs: number, endedAtMs: number): number {
  const ms = endedAtMs - startedAtMs;
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return Math.min(120, Math.max(1, Math.ceil(ms / 60000)));
}
