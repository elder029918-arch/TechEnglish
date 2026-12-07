import { describe, expect, it } from "vitest";
import { pronunciationTip, scorePronunciation } from "./score";

describe("scorePronunciation", () => {
  it("100 % si coincide aunque cambien mayúsculas, puntuación o contracciones", () => {
    const r = scorePronunciation("i cannot log in to my account", "I can't log in to my account.", "DURO");
    expect(r.score).toBe(100);
    expect(r.passed).toBe(true);
  });
  it("marca las palabras no reconocidas y aplica el umbral de la severidad", () => {
    const r = scorePronunciation("please restar your computer", "Please restart your computer.", "DURO");
    expect(r.missed).toEqual(["restart"]);
    expect(r.score).toBe(75);
    expect(r.passed).toBe(false);
    expect(scorePronunciation("please restart your computer now", "Please restart your computer.", "SUAVE").passed).toBe(true);
  });
  it("vacío = 0", () => expect(scorePronunciation("", "Hello there", "SUAVE").score).toBe(0));
});

describe("pronunciationTip", () => {
  it("da consejos para sonidos difíciles", () => {
    expect(pronunciationTip("screen")).toContain("es-");
    expect(pronunciationTip("three")).toContain("th");
    expect(pronunciationTip("ok")).toBeNull();
  });
});
