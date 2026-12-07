import { normalizeWord } from "@/lib/text/diff";

export type AnswerCheck = { result: "correct" | "typo" | "wrong"; expected: string };

/** Normaliza una respuesta: minúsculas, sin puntuación, espacios simples. */
export function normalizeAnswer(text: string): string {
  return text.trim().split(/\s+/).map(normalizeWord).filter(Boolean).join(" ");
}

/** Distancia de edición (Levenshtein). */
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/**
 * Compara la respuesta con el término. Una letra de diferencia en palabras de 5+ letras
 * cuenta como «typo»: se acepta pero se marca la ortografía.
 * Para respuestas por voz se ignora la ortografía (el reconocedor ya escribe bien).
 */
export function checkAnswer(answer: string, term: string, mode: "text" | "voice" = "text"): AnswerCheck {
  const a = normalizeAnswer(answer);
  const t = normalizeAnswer(term);
  if (a === t) return { result: "correct", expected: term };
  // Artículo opcional al inicio ("a firewall" ≈ "firewall")
  const strip = (s: string) => s.replace(/^(a|an|the|to) /, "");
  if (strip(a) === strip(t)) return { result: "correct", expected: term };
  if (mode === "voice") return { result: "wrong", expected: term };
  if (t.length >= 5 && editDistance(strip(a), strip(t)) === 1) return { result: "typo", expected: term };
  return { result: "wrong", expected: term };
}

/** Calidad SM-2 a partir del resultado: 1.er intento bien = la que elija (3–5); con fallos previos = 2. */
export function qualityFromAttempts(attempts: number, chosen: 3 | 4 | 5, hadTypo: boolean): number {
  if (attempts > 1) return 2;
  return hadTypo ? Math.min(3, chosen) : chosen;
}
