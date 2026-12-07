import { describe, expect, it } from "vitest";
import { isTextAcceptable, normalizeTextFeedback, wordCount, type TextFeedback } from "./textFeedback";

const base: TextFeedback = { corrected: "", errors: [], content: "Bien.", task_completed: true, model_answer: "Hi.", tips: [], scold: "" };
const tone = { category: "TONE" as const, original: "hey", correction: "hello", explanation: "x" };
const gram = { category: "GRAMMAR" as const, original: "he don't", correction: "he doesn't", explanation: "x" };

describe("wordCount", () => {
  it("cuenta palabras reales", () => expect(wordCount(" Hello, I'm  here — ok ")).toBe(4));
});

describe("isTextAcceptable", () => {
  const o = { taskCompleted: true, words: 30, minWords: 20 };
  it("Duro exige cero errores; Firme tolera solo menores; Suave uno grave", () => {
    expect(isTextAcceptable([tone], "DURO", o)).toBe(false);
    expect(isTextAcceptable([tone], "FIRME", o)).toBe(true);
    expect(isTextAcceptable([gram], "FIRME", o)).toBe(false);
    expect(isTextAcceptable([gram, tone], "SUAVE", o)).toBe(true);
  });
  it("exige cumplir la tarea y el mínimo de palabras", () => {
    expect(isTextAcceptable([], "SUAVE", { ...o, words: 5 })).toBe(false);
    expect(isTextAcceptable([], "SUAVE", { ...o, taskCompleted: false })).toBe(false);
  });
});

describe("normalizeTextFeedback", () => {
  it("quita falsos errores y duplicados, y regaña si es corto", () => {
    const r = normalizeTextFeedback(
      { ...base, errors: [gram, gram, { ...tone, correction: "HEY" }] },
      "DURO",
      1,
      { text: "he don't work", minWords: 20 },
    );
    expect(r.errors).toHaveLength(1);
    expect(r.acceptable).toBe(false);
    expect(r.scold).toContain("Muy corto");
  });
  it("felicita cuando pasa", () => {
    const r = normalizeTextFeedback(base, "DURO", 2, { text: "one two three", minWords: 3 });
    expect(r.acceptable).toBe(true);
    expect(r.scold).toContain("2 intentos");
  });
});
