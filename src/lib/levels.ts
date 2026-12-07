import type { CefrLevel } from "@/generated/prisma/enums";

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const satisfies readonly CefrLevel[];
export type Level = (typeof LEVELS)[number];

export function levelIndex(level: Level): number {
  return LEVELS.indexOf(level);
}

export function levelAt(index: number): Level {
  return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, Math.round(index)))];
}

/** Meta: B2 (el objetivo del curso); si ya estás en B2 o más, C1. */
export function goalFor(level: Level): Level {
  return levelIndex(level) >= levelIndex("B2") ? "C1" : "B2";
}

/** Progreso hacia C1 en porcentaje (A1 = 0 %, C1 = 100 %). */
export function levelPercent(level: Level): number {
  return Math.round((levelIndex(level) / (LEVELS.length - 1)) * 100);
}

export const LEVEL_INFO: Record<Level, { name: string; description: string }> = {
  A1: { name: "Principiante", description: "Entiendes y usas frases muy básicas. Toca construir la base." },
  A2: { name: "Básico", description: "Te defiendes en situaciones sencillas y conocidas, con frases cortas." },
  B1: { name: "Intermedio", description: "Te explicas en situaciones comunes del día a día y del trabajo, aunque con errores." },
  B2: { name: "Intermedio alto", description: "Conversas con fluidez y pocos errores, incluso por teléfono o en el trabajo." },
  C1: { name: "Avanzado", description: "Te expresas con precisión y naturalidad incluso en temas complejos." },
};
