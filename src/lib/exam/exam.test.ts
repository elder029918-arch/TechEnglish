import { describe, expect, it } from "vitest";
import { PLACEMENT_ITEMS } from "@/lib/placement/bank";
import { buildExam, examLevels } from "./build";
import { easyModeAfterExam, scoreExam, writingScoreFrom, type ExamAnswers } from "./scoring";

function perfect(paper: ReturnType<typeof buildExam>, onlyLevel?: string): ExamAnswers {
  const ok = (level: string) => !onlyLevel || level === onlyLevel;
  return {
    grammar: Object.fromEntries(paper.grammar.map((g) => [g.id, ok(g.level) ? String(PLACEMENT_ITEMS.find((i) => i.id === g.id)!.answer) : "9"])),
    vocab: Object.fromEntries(paper.vocab.map((v) => [v.id, ok(v.level) ? v.id : "x"])),
    listening: Object.fromEntries(paper.listening.map((l) => [l.id, ok(l.level) ? l.text : ""])),
    reading: Object.fromEntries(paper.reading.questions.map((_, i) => [String(i), ok(paper.reading.level) ? "0" : "1"])),
  };
}

describe("buildExam", () => {
  it("mitad de su nivel y mitad del siguiente; estable con la misma semilla", () => {
    const p = buildExam("A2", "s1");
    expect(p.grammar).toHaveLength(8);
    expect(p.grammar.filter((g) => g.level === "B1")).toHaveLength(4);
    expect(p.vocab).toHaveLength(6);
    expect(p.listening).toHaveLength(4);
    expect(p.reading.level).toBe("B1");
    expect(p.writing.level).toBe("A2");
    expect(buildExam("A2", "s1")).toEqual(p);
    // Las opciones no revelan la respuesta (vocab incluye el término correcto entre 4)
    for (const v of p.vocab) expect(v.options.map((o) => o.value)).toContain(v.id);
  });
  it("C1 solo usa C1", () => {
    expect(examLevels("C1")).toEqual({ lower: "C1", upper: "C1" });
    expect(buildExam("C1", "x").grammar.every((g) => g.level === "C1")).toBe(true);
  });
});

describe("scoreExam", () => {
  it("todo bien + buena escritura → sube", () => {
    const p = buildExam("A2", "s1");
    const r = scoreExam(p, perfect(p), 90);
    expect(r.decision).toBe("up");
    expect(r.newLevel).toBe("B1");
    expect(r.overall).toBe(98);
  });
  it("solo su nivel bien → se queda; la escucha y la lectura (siguiente nivel) son débiles", () => {
    const p = buildExam("A2", "s1");
    const r = scoreExam(p, perfect(p, "A2"), 80);
    expect(r.decision).toBe("same");
    expect(r.lowerPct).toBe(100);
    expect(r.upperPct).toBe(0);
    expect(r.weak).toContain("reading");
  });
  it("casi todo mal → baja (pero nunca de A1)", () => {
    const p = buildExam("B1", "s2");
    const empty: ExamAnswers = { grammar: {}, vocab: {}, listening: {}, reading: {} };
    expect(scoreExam(p, empty, 0).newLevel).toBe("A2");
    const a1 = buildExam("A1", "s2");
    expect(scoreExam(a1, empty, 0).newLevel).toBe("A1");
  });
});

describe("writingScoreFrom", () => {
  it("resta por errores, tarea incumplida y texto corto", () => {
    expect(writingScoreFrom({ errors: [], task_completed: true, words: 30 }, 25)).toBe(100);
    expect(writingScoreFrom({ errors: [{ category: "GRAMMAR" }, { category: "TONE" }], task_completed: true, words: 30 }, 25)).toBe(83);
    expect(writingScoreFrom({ errors: [], task_completed: false, words: 10 }, 20)).toBe(50);
  });
});

describe("modo fácil automático tras el examen", () => {
  it("subir de nivel lo apaga; en A1 con menos del 40 % se enciende", () => {
    expect(easyModeAfterExam("A1", { decision: "up", lowerPct: 90 })).toEqual({ easyMode: false });
    expect(easyModeAfterExam("A1", { decision: "same", lowerPct: 30 })).toEqual({ easyMode: true });
    expect(easyModeAfterExam("A2", { decision: "same", lowerPct: 30 })).toEqual({});
    expect(easyModeAfterExam("B1", { decision: "same", lowerPct: 60 })).toEqual({});
  });
});
