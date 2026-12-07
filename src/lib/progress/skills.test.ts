import { describe, expect, it } from "vitest";
import { skillLevels } from "./skills";

describe("nivel por habilidad", () => {
  it("sube, baja o se queda según la precisión y el examen", () => {
    const r = skillLevels("B1", {
      listening: { ok: 9, total: 10 },
      writing: { ok: 2, total: 10 },
      reading: { ok: 7, total: 10, exam: 50 },
      speaking: { ok: 1, total: 3 },
      grammar: { ok: 0, total: 0, exam: 95 },
    });
    const by = Object.fromEntries(r.map((s) => [s.key, s]));
    expect(by.listening).toMatchObject({ level: "B2", trend: "up", score: 90 });
    expect(by.writing).toMatchObject({ level: "A2", trend: "down" });
    expect(by.reading).toMatchObject({ level: "B1", trend: "same", score: 60 });
    expect(by.speaking).toMatchObject({ level: "B1", trend: "none", score: null });
    expect(by.grammar).toMatchObject({ level: "B2", score: 95 });
  });
  it("no pasa de C1 ni baja de A1", () => {
    expect(skillLevels("C1", { vocab: { ok: 10, total: 10 } }).find((s) => s.key === "vocab")!.level).toBe("C1");
    expect(skillLevels("A1", { vocab: { ok: 0, total: 10 } }).find((s) => s.key === "vocab")!.level).toBe("A1");
  });
});
