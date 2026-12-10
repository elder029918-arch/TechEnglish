import { describe, expect, it } from "vitest";
import { birthYearFromAge, ageFromBirthYear, isYouth, onboardingPatch, onPath, startUnitFromPlacement } from "./profile";

const now = new Date("2026-12-10T12:00:00Z");

describe("perfil del modo principiante", () => {
  it("16 es joven y 17 no", () => {
    expect(isYouth(birthYearFromAge(16, now), now)).toBe(true);
    expect(isYouth(birthYearFromAge(17, now), now)).toBe(false);
    expect(isYouth(null, now)).toBe(false);
  });
  it("la edad se calcula del año de nacimiento", () => {
    expect(ageFromBirthYear(2014, now)).toBe(12);
  });
  it("joven desde cero: suave, general, 30 min y empieza en la unidad 1", () => {
    expect(onboardingPatch(12, "CERO", now)).toMatchObject({ birthYear: 2014, selfLevel: "CERO", severity: "SUAVE", focus: "GENERAL", dailyGoalMinutes: 30, level: "A1", easyMode: true, pathStartUnit: 1, placedAt: now });
  });
  it("joven intermedio: hace la prueba (sin placedAt ni camino)", () => {
    const p = onboardingPatch(14, "INTERMEDIO", now);
    expect(p).toMatchObject({ severity: "SUAVE", focus: "GENERAL", dailyGoalMinutes: 30 });
    expect(p.placedAt).toBeUndefined();
    expect(p.pathStartUnit).toBeUndefined();
  });
  it("adulto desde cero: firme, 60 min y sin tocar el enfoque", () => {
    const p = onboardingPatch(30, "CERO", now);
    expect(p).toMatchObject({ severity: "FIRME", dailyGoalMinutes: 60, pathStartUnit: 1 });
    expect(p.focus).toBeUndefined();
  });
  it("adulto avanzado: solo edad, nivel declarado y fecha", () => {
    expect(Object.keys(onboardingPatch(30, "AVANZADO", now)).sort()).toEqual(["birthYear", "onboardedAt", "selfLevel"]);
  });
  it("unidad de inicio según la evaluación", () => {
    expect(startUnitFromPlacement("A1", true)).toBe(1);
    expect(startUnitFromPlacement("A1", false)).toBe(4);
    expect(startUnitFromPlacement("A2", false)).toBeNull();
  });
  it("en el camino: con unidad, sin graduarse y por debajo de A2", () => {
    expect(onPath({ pathStartUnit: 1, pathGraduatedAt: null, level: "A1" })).toBe(true);
    expect(onPath({ pathStartUnit: 1, pathGraduatedAt: null, level: "A2" })).toBe(false);
    expect(onPath({ pathStartUnit: 1, pathGraduatedAt: now, level: "A1" })).toBe(false);
    expect(onPath({ pathStartUnit: null, pathGraduatedAt: null, level: "A1" })).toBe(false);
  });
});
