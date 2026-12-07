import { normalizeWord, wordDiff, type DiffToken } from "@/lib/text/diff";
import { editDistance } from "@/lib/vocab/check";

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b/g, "can not"],
  [/\bcannot\b/g, "can not"],
  [/\bwon't\b/g, "will not"],
  [/\bshan't\b/g, "shall not"],
  [/\bi'm\b/g, "i am"],
  [/\b(\w+)n't\b/g, "$1 not"],
  [/\b(\w+)'re\b/g, "$1 are"],
  [/\b(\w+)'ve\b/g, "$1 have"],
  [/\b(\w+)'ll\b/g, "$1 will"],
  [/\b(\w+)'d\b/g, "$1 would"],
  [/\b(it|that|there|what|he|she|who|where|here)'s\b/g, "$1 is"],
  [/\blet's\b/g, "let us"],
];

/** Minúsculas, apóstrofos rectos y contracciones expandidas: «don't» = «do not». */
export function canonical(text: string): string {
  let t = text.toLowerCase().replace(/[‘’]/g, "'").replace(/-/g, " ");
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  return t
    .split(/\s+/)
    .map(normalizeWord)
    .filter(Boolean)
    .join(" ");
}

export interface DictationResult {
  correct: boolean;
  /** Porcentaje de palabras esperadas que escribió bien. */
  score: number;
  diff: DiffToken[];
  /** Palabras mal escritas por una letra (se cuentan como bien, con aviso). */
  typos: string[];
}

/**
 * Compara el dictado con la frase. Se acepta como correcto si todas las palabras coinciden;
 * una letra de diferencia en palabras de 5+ letras cuenta como bien, con aviso de ortografía.
 */
export function checkDictation(answer: string, expected: string): DictationResult {
  const raw = wordDiff(canonical(answer), canonical(expected));
  // Emparejar «del + add» contiguos que solo difieren en una letra → typo (se trata como igual).
  const diff: DiffToken[] = [];
  const typos: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const a = raw[i];
    const b = raw[i + 1];
    if (b && ((a.type === "del" && b.type === "add") || (a.type === "add" && b.type === "del"))) {
      const said = a.type === "del" ? a.text : b.text;
      const exp = a.type === "add" ? a.text : b.text;
      if (exp.length >= 5 && editDistance(said, exp) === 1) {
        diff.push({ type: "same", text: exp });
        typos.push(exp);
        i++;
        continue;
      }
    }
    diff.push(a);
  }
  const expectedCount = diff.filter((t) => t.type !== "del").length;
  const same = diff.filter((t) => t.type === "same").length;
  const correct = diff.every((t) => t.type === "same");
  return { correct, score: expectedCount ? Math.round((same / expectedCount) * 100) : 0, diff, typos };
}

/** Revisa los huecos del modo completar. Devuelve qué huecos están bien. */
export function checkBlanks(answers: string[], expected: string[]): boolean[] {
  return expected.map((exp, i) => {
    const a = canonical(answers[i] ?? "");
    const e = canonical(exp);
    if (a === e) return true;
    return e.length >= 6 && editDistance(a, e) === 1;
  });
}
