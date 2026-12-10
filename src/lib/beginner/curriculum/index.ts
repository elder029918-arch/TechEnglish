import { unitSchema, type Lesson, type Unit } from "./types";
import { englishWords, FUNCTION_WORDS } from "./words";
import { unit01 } from "./unit01";
import { unit02 } from "./unit02";
import { unit03 } from "./unit03";
import { unit04 } from "./unit04";
import { unit05 } from "./unit05";
import { unit06 } from "./unit06";
import { unit07 } from "./unit07";
import { unit08 } from "./unit08";
import { unit09 } from "./unit09";
import { unit10 } from "./unit10";

export type * from "./types";
export { FUNCTION_WORDS };

/** Las unidades del camino, validadas con zod al cargar. */
export const UNITS: Unit[] = [unit01, unit02, unit03, unit04, unit05, unit06, unit07, unit08, unit09, unit10].map((u) => unitSchema.parse(u));

const LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);
const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));

export function lessonById(id: string): Lesson | undefined {
  return BY_ID.get(id);
}

/** Todas las lecciones y pruebas, en orden. */
export function allLessons(): Lesson[] {
  return LESSONS;
}

/**
 * Palabras enseñadas hasta una lección (incluida): las de las tarjetas «Aprende» de las lecciones
 * anteriores y de la propia, más las palabras funcionales. En minúsculas y sin puntuación.
 */
export function taughtWordsBefore(lessonId: string): Set<string> {
  const out = new Set<string>(FUNCTION_WORDS);
  for (const l of LESSONS) {
    for (const c of l.learn) for (const it of c.items) for (const w of englishWords(it.en)) out.add(w);
    if (l.id === lessonId) break;
  }
  return out;
}
