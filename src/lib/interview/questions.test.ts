import { describe, expect, it } from "vitest";
import { minWordsFor, pickInterview, QUESTIONS } from "./questions";

describe("pickInterview", () => {
  it("empieza con presentación, termina con cierre y no repite", () => {
    const qs = pickInterview("B1", new Set());
    expect(qs[0].kind).toBe("Presentación");
    expect(qs.at(-1)!.kind).toBe("Cierre");
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    expect(qs.length).toBeGreaterThanOrEqual(6);
  });
  it("A1 no recibe preguntas de B2 en adelante", () => {
    expect(pickInterview("A1", new Set()).every((q) => ["A1", "A2"].includes(q.minLevel))).toBe(true);
  });
  it("prioriza las que no ha respondido", () => {
    const first = pickInterview("B2", new Set())[0].id;
    expect(pickInterview("B2", new Set([first]))[0].id).not.toBe(first);
  });
  it("ids únicos y mínimo de palabras creciente", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    expect(minWordsFor("A1")).toBeLessThan(minWordsFor("C1"));
  });
});

describe("enfoque de la entrevista", () => {
  it("inglés general: solo preguntas generales, sin técnicas", () => {
    const qs = pickInterview("B1", new Set(), undefined, "GENERAL");
    expect(qs.length).toBeGreaterThanOrEqual(6);
    expect(qs.every((q) => q.topic === "general")).toBe(true);
    expect(qs.some((q) => q.kind === "Técnica")).toBe(false);
  });
  it("soporte TI: ninguna pregunta general", () => {
    expect(pickInterview("B1", new Set(), undefined, "IT").every((q) => q.topic !== "general")).toBe(true);
  });
});
