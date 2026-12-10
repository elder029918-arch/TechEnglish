import type { Severity } from "@/lib/coach/persona";
import { levelIndex, type Level } from "@/lib/levels";

/** Joven = 16 años o menos. */
export const YOUTH_MAX_AGE = 16;

export type Knowledge = "CERO" | "INTERMEDIO" | "MEDIO" | "AVANZADO";

export function birthYearFromAge(age: number, now: Date): number {
  return now.getUTCFullYear() - age;
}

export function ageFromBirthYear(birthYear: number, now: Date): number {
  return now.getUTCFullYear() - birthYear;
}

/** Sin año de nacimiento no se asume nada: no es joven. */
export function isYouth(birthYear: number | null | undefined, now: Date): boolean {
  if (birthYear == null) return false;
  return ageFromBirthYear(birthYear, now) <= YOUTH_MAX_AGE;
}

export interface OnboardingPatch {
  birthYear: number;
  selfLevel: Knowledge;
  onboardedAt: Date;
  severity?: Severity;
  focus?: "GENERAL";
  dailyGoalMinutes?: number;
  placedAt?: Date;
  level?: "A1";
  easyMode?: true;
  pathStartUnit?: 1;
}

/** Cambios al perfil al responder /bienvenida. Los valores por defecto se aplican solo una vez, aquí. */
export function onboardingPatch(age: number, knowledge: Knowledge, now: Date): OnboardingPatch {
  const patch: OnboardingPatch = { birthYear: birthYearFromAge(age, now), selfLevel: knowledge, onboardedAt: now };
  const youth = age <= YOUTH_MAX_AGE;
  if (youth) {
    patch.severity = "SUAVE";
    patch.focus = "GENERAL";
    patch.dailyGoalMinutes = 30;
  } else if (knowledge === "CERO") {
    patch.severity = "FIRME";
    patch.dailyGoalMinutes = 60;
  }
  if (knowledge === "CERO") {
    patch.placedAt = now;
    patch.level = "A1";
    patch.easyMode = true;
    patch.pathStartUnit = 1;
  }
  return patch;
}

/** Unidad del camino donde empieza quien hizo la evaluación de nivel. */
export function startUnitFromPlacement(level: Level, beginner: boolean): number | null {
  if (beginner) return 1;
  if (level === "A1") return 4;
  return null;
}

/** «En el camino»: tiene unidad de inicio, no se ha graduado y su nivel es menor que A2. Se calcula, no se guarda. */
export function onPath(p: { pathStartUnit: number | null; pathGraduatedAt: Date | null; level: Level }): boolean {
  return p.pathStartUnit != null && p.pathGraduatedAt == null && levelIndex(p.level) < levelIndex("A2");
}
