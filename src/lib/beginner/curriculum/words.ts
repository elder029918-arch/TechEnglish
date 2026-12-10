/** Nombres propios que se usan en los ejercicios: no hace falta enseñarlos. */
export const NAMES: readonly string[] = ["sam", "ana", "leo", "mia", "tom", "emma", "ben", "lucy", "jack", "nina"];

/**
 * Palabras funcionales que se dan por enseñadas con la gramática (en minúsculas, sin puntuación):
 * pronombres, «am/is/are», artículos, «my/your», «this/that», «yes/no/not» y unas pocas contracciones.
 * Todo lo demás debe estar en una tarjeta «Aprende» antes de usarse.
 */
export const FUNCTION_WORDS: ReadonlySet<string> = new Set([
  "i", "you", "he", "she", "it", "we", "they",
  "am", "is", "are",
  "a", "an", "the", "and",
  "my", "your", "this", "that",
  "yes", "no", "not",
  "i'm", "you're", "it's", "that's",
  ...NAMES,
]);

/** Palabras que siempre llevan mayúscula (nombres, días y el idioma). */
export const PROPER: ReadonlySet<string> = new Set([...NAMES, "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "english", "i", "i'm"]);

/** Palabras en inglés de un texto: minúsculas, sin puntuación ni números, conservando el apóstrofo («what's»). */
export function englishWords(text: string): string[] {
  return text.toLowerCase().replace(/[’‘]/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
}
