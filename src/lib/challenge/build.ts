import { focusOrder, type Focus } from "@/lib/focus";
import { levelIndex, LEVELS, type Level } from "@/lib/levels";
import { plainText, segments, SENTENCES } from "@/lib/listening/bank";
import { PLACEMENT_ITEMS } from "@/lib/placement/bank";
import { DECK } from "@/lib/vocab/deck";
import { seeded } from "@/lib/exam/build";

/** Duración del reto rápido. */
export const CHALLENGE_SECONDS = 60;
/** Puntos por acierto y bono por racha de aciertos seguidos (desde el 3.º). */
export const POINTS = 10;
export const COMBO_BONUS = 5;

export type ChallengeKind = "vocab" | "completa" | "gramatica" | "escucha";

export interface ChallengeQuestion {
  id: string;
  kind: ChallengeKind;
  /** Instrucción corta en español. */
  label: string;
  /** Lo que se muestra (en inglés salvo en vocabulario). */
  prompt: string;
  /** Escucha: el texto que dice la voz. */
  audio?: string;
  options: string[];
  answer: string;
}

/** Puntos de una respuesta correcta según la racha de aciertos seguidos (incluida esta). */
export function pointsFor(combo: number): number {
  return POINTS + (combo >= 3 ? COMBO_BONUS : 0);
}

/**
 * Preguntas variadas de tu nivel y el anterior, mezcladas: vocabulario, completar,
 * gramática y escucha. El reto es un juego: las respuestas viajan al navegador.
 */
export function buildChallenge(level: Level, focus: Focus, seed: string, count = 40): ChallengeQuestion[] {
  const i = levelIndex(level);
  const levels = new Set<Level>([level, LEVELS[Math.max(0, i - 1)]]);
  const at = <T extends { level: Level }>(xs: readonly T[]) => xs.filter((x) => levels.has(x.level));
  const shuffle = <T,>(xs: readonly T[], tag: string) => seeded(xs, `${seed}:${tag}`);

  const deck = at(focusOrder(DECK, focus));
  const vocab: ChallengeQuestion[] = shuffle(deck, "v").map((d) => {
    const wrong = shuffle(deck.filter((x) => x.term !== d.term), `v:${d.term}`).slice(0, 3).map((x) => x.term);
    return { id: `v:${d.term}`, kind: "vocab", label: "¿Cómo se dice…?", prompt: d.meaningEs, options: shuffle([d.term, ...wrong], `vo:${d.term}`), answer: d.term };
  });

  const sentences = at(focusOrder(SENTENCES, focus));
  const blanks = sentences.flatMap((s) => segments(s.marked).filter((g) => g.blank).map((g) => g.text));
  const completa: ChallengeQuestion[] = shuffle(sentences, "c").map((s) => {
    const segs = segments(s.marked);
    const target = segs.find((g) => g.blank)!.text;
    const prompt = segs.map((g) => (g.blank && g.text === target ? "____" : g.text)).join("");
    const wrong = shuffle([...new Set(blanks.filter((b) => b.toLowerCase() !== target.toLowerCase()))], `c:${s.id}`).slice(0, 3);
    return { id: `c:${s.id}`, kind: "completa", label: "Completa la frase", prompt, options: shuffle([target, ...wrong], `co:${s.id}`), answer: target };
  });

  const grammar: ChallengeQuestion[] = shuffle(at(PLACEMENT_ITEMS.filter((p) => p.kind === "grammar")), "g").map((g) => ({
    id: `g:${g.id}`,
    kind: "gramatica",
    label: "Elige la palabra correcta",
    prompt: g.prompt,
    options: shuffle(g.options, `go:${g.id}`),
    answer: g.options[g.answer],
  }));

  const escucha: ChallengeQuestion[] = shuffle(sentences, "e").map((s) => {
    const text = plainText(s.marked);
    const wrong = shuffle(sentences.filter((x) => x.id !== s.id), `e:${s.id}`).slice(0, 2).map((x) => plainText(x.marked));
    return { id: `e:${s.id}`, kind: "escucha", label: "¿Qué frase escuchaste?", prompt: "", audio: text, options: shuffle([text, ...wrong], `eo:${s.id}`), answer: text };
  });

  // Intercala los tipos para que el ritmo cambie en cada pregunta.
  const pools = [vocab, completa, grammar, escucha];
  const out: ChallengeQuestion[] = [];
  for (let k = 0; out.length < count && pools.some((p) => p.length > k); k++) {
    for (const p of pools) if (p[k] && out.length < count) out.push(p[k]);
  }
  return out;
}
