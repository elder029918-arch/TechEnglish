import { describe, expect, it } from "vitest";
import { PLACEMENT_ITEMS, publicItems } from "./bank";
import { finalLevel, isBeginner, objectiveLevel, scoreByLevel, type Answers, type LevelScore } from "./scoring";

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

describe("principiante (antes de A1)", () => {
  const sc = (a1: number, a2 = 0) => [
    { level: "A1" as const, correct: a1, total: 8 },
    { level: "A2" as const, correct: a2, total: 5 },
  ];
  it("no domina A1 ni A2 y la escritura no pasa de A1", () => {
    expect(isBeginner(sc(2), null)).toBe(true);
    expect(isBeginner(sc(2), "A1")).toBe(true);
  });
  it("no es principiante si domina A1, si domina A2 o si escribe mejor que A1", () => {
    expect(isBeginner(sc(6), null)).toBe(false);
    expect(isBeginner(sc(2, 4), null)).toBe(false);
    expect(isBeginner(sc(2), "A2")).toBe(false);
  });
  it("el banco es de inglés general e incluye preguntas iniciales muy básicas", () => {
    expect(PLACEMENT_ITEMS.filter((i) => i.starter).length).toBeGreaterThanOrEqual(3);
    expect(PLACEMENT_ITEMS.some((i) => /server|VPN|help desk|printer|password|laptop|log in/i.test(`${i.prompt} ${i.audio ?? ""}`))).toBe(false);
  });
});

describe("nivel final con la parte hablada", () => {
  it("la parte objetiva pesa el doble; escritura y habla una parte cada una", () => {
    expect(finalLevel("B1", "B1", "B1")).toBe("B1");
    expect(finalLevel("B1", "A2", "A1")).toBe("A2"); // (2+2+1+0)/4 = 1.25
    expect(finalLevel("B1", null, null)).toBe("B1");
    expect(isBeginner(s([2, 8], [0, 5], [0, 6], [0, 5], [0, 5]), null, "A2")).toBe(false);
  });
});
