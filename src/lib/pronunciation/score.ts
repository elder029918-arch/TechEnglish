import type { Severity } from "@/lib/coach/persona";
import { canonical } from "@/lib/listening/check";
import { wordDiff, type DiffToken } from "@/lib/text/diff";

/** Porcentaje mínimo de palabras reconocidas para aprobar, según la severidad. */
export const PASS_SCORE: Record<Severity, number> = { SUAVE: 80, FIRME: 90, DURO: 100 };

export interface PronunciationResult {
  score: number;
  passed: boolean;
  /** Palabras de la frase que el reconocedor no entendió. */
  missed: string[];
  /** Palabras de la frase marcadas como bien/mal, en orden. */
  words: { text: string; ok: boolean }[];
}

/** Compara lo que entendió el reconocedor con la frase (sin mayúsculas, puntuación ni contracciones). */
export function scorePronunciation(transcript: string, expected: string, severity: Severity): PronunciationResult {
  const diff: DiffToken[] = wordDiff(canonical(transcript), canonical(expected));
  const words = diff.filter((t) => t.type !== "del").map((t) => ({ text: t.text, ok: t.type === "same" }));
  const ok = words.filter((w) => w.ok).length;
  const score = words.length ? Math.round((ok / words.length) * 100) : 0;
  return { score, passed: score >= PASS_SCORE[severity], missed: words.filter((w) => !w.ok).map((w) => w.text), words };
}

/** Consejos para errores típicos de hispanohablantes, según la palabra. */
const TIPS: { re: RegExp; tip: string }[] = [
  { re: /^s[ptkcmnlw]/, tip: "No digas «es-» al inicio: empieza directo con la «s» (s-top, no es-top)." },
  { re: /th/, tip: "«th»: pon la punta de la lengua entre los dientes y sopla (no es «d» ni «t»)." },
  { re: /^v|v/, tip: "La «v» inglesa vibra: dientes de arriba sobre el labio de abajo (no es «b»)." },
  { re: /ed$/, tip: "Terminación -ed: suena «t», «d» o «id», casi nunca «ed» completo (worked = «workt»)." },
  { re: /^h/, tip: "La «h» inglesa se aspira suave, como una «j» muy ligera (help = «jelp» suave)." },
  { re: /^w/, tip: "La «w» suena como «u» rápida al inicio (Wi-Fi = «uai-fai»)." },
  { re: /(ee|ea)/, tip: "«ee/ea» es una «i» larga; alárgala un poco más que en español." },
  { re: /^j/, tip: "La «j» inglesa suena «ch» suave con vibración (job = «dyob»), no como la jota española." },
  { re: /sh/, tip: "«sh» es como pedir silencio: «shhh»." },
];

export function pronunciationTip(word: string): string | null {
  const w = word.toLowerCase();
  return TIPS.find((t) => t.re.test(w))?.tip ?? null;
}
