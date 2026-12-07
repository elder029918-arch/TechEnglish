import { describe, expect, it } from "vitest";
import { checkAnswer, editDistance, normalizeAnswer, qualityFromAttempts } from "./check";

describe("checkAnswer", () => {
  it("acepta mayúsculas, puntuación y artículo opcional", () => {
    expect(checkAnswer("  Firewall. ", "firewall").result).toBe("correct");
    expect(checkAnswer("a firewall", "firewall").result).toBe("correct");
    expect(checkAnswer("log in", "to log in").result).toBe("correct");
    expect(normalizeAnswer("Don’t  PANIC!")).toBe("don't panic");
  });
  it("una letra de diferencia en palabras largas es error de ortografía (se acepta)", () => {
    expect(checkAnswer("pasword", "password").result).toBe("typo");
    expect(checkAnswer("bakup", "backup").result).toBe("typo");
    expect(checkAnswer("lap", "log")).toMatchObject({ result: "wrong", expected: "log" });
  });
  it("por voz no hay tolerancia de ortografía", () => {
    expect(checkAnswer("pasword", "password", "voice").result).toBe("wrong");
    expect(checkAnswer("Password", "password", "voice").result).toBe("correct");
  });
  it("editDistance", () => {
    expect(editDistance("kitten", "sitting")).toBe(3);
    expect(editDistance("", "abc")).toBe(3);
  });
});

describe("qualityFromAttempts", () => {
  it("con intentos fallidos la calidad es 2 (vuelve a empezar)", () => {
    expect(qualityFromAttempts(2, 5, false)).toBe(2);
  });
  it("al primer intento usa la elección; con error de ortografía máximo 3", () => {
    expect(qualityFromAttempts(1, 5, false)).toBe(5);
    expect(qualityFromAttempts(1, 5, true)).toBe(3);
  });
});
