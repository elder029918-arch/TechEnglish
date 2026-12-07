import { describe, expect, it } from "vitest";
import { PLACEMENT_ITEMS, publicItems } from "./bank";
import { finalLevel, objectiveLevel, scoreByLevel, type Answers, type LevelScore } from "./scoring";

const s = (...pairs: [number, number][]): LevelScore[] =>
  (["A1", "A2", "B1", "B2", "C1"] as const).map((level, i) => ({ level, correct: pairs[i][0], total: pairs[i][1] }));

/** Responde bien todos los ítems de los niveles indicados y mal el resto. */
function answersFor(levels: string[]): Answers {
  return Object.fromEntries(PLACEMENT_ITEMS.map((i) => [i.id, levels.includes(i.level) ? i.answer : (i.answer + 1) % i.options.length]));
}

describe("banco de preguntas", () => {
  it("cada nivel tiene al menos 5 ítems y respuestas válidas", () => {
    for (const lvl of ["A1", "A2", "B1", "B2", "C1"]) {
      expect(PLACEMENT_ITEMS.filter((i) => i.level === lvl).length).toBeGreaterThanOrEqual(5);
    }
    for (const i of PLACEMENT_ITEMS) expect(i.options[i.answer]).toBeDefined();
    expect(new Set(PLACEMENT_ITEMS.map((i) => i.id)).size).toBe(PLACEMENT_ITEMS.length);
  });
  it("los ítems públicos no revelan la respuesta y barajan las opciones", () => {
    const pub = publicItems();
    expect(JSON.stringify(pub)).not.toContain('"answer"');
    const firstIsCorrect = pub.filter((p) => p.options[0].value === 0).length;
    expect(firstIsCorrect).toBeLessThan(pub.length / 2);
    expect(publicItems()).toEqual(pub); // determinista
  });
});

describe("objectiveLevel", () => {
  it("nivel más alto dominado de forma consecutiva", () => {
    expect(objectiveLevel(scoreByLevel(answersFor(["A1", "A2"])))).toBe("A2");
    expect(objectiveLevel(scoreByLevel(answersFor(["A1", "A2", "B1", "B2", "C1"])))).toBe("C1");
  });
  it("sin dominar nada queda en A1", () => {
    expect(objectiveLevel(scoreByLevel({}))).toBe("A1");
  });
  it("tolera un nivel fallado si domina el siguiente, pero no dos seguidos", () => {
    expect(objectiveLevel(s([5, 5], [2, 5], [5, 6], [1, 5], [0, 5]))).toBe("B1");
    expect(objectiveLevel(s([5, 5], [1, 5], [2, 6], [5, 5], [5, 5]))).toBe("A1");
  });
  it("60 % basta para dominar un nivel", () => {
    expect(objectiveLevel(s([3, 5], [3, 5], [3, 6], [0, 5], [0, 5]))).toBe("A2");
  });
});

describe("finalLevel", () => {
  it("pondera 2/3 objetiva y 1/3 escritura", () => {
    expect(finalLevel("B1", null)).toBe("B1");
    expect(finalLevel("B1", "B1")).toBe("B1");
    expect(finalLevel("B1", "A1")).toBe("A2"); // (2*2+0)/3 = 1.33
    expect(finalLevel("A2", "B2")).toBe("B1"); // (1*2+3)/3 = 1.67
    expect(finalLevel("C1", "C1")).toBe("C1");
  });
});

describe("orden de la evaluación", () => {
  it("primero gramática y después escucha", () => {
    const kinds = publicItems().map((p) => p.kind);
    expect(kinds.indexOf("listening")).toBe(kinds.lastIndexOf("grammar") + 1);
  });
});
