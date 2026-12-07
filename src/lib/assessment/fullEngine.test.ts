import { describe, expect, it } from "vitest";
import { LEVELS, type Level } from "@/lib/levels";
import { FULL_ITEMS } from "./fullBank";
import { decide, nextItems, overallLevel, publicItem, receptiveLevel, skillLevel, type FullAnswers } from "./fullEngine";
import { ratedAt, ratedIndex } from "./speaking";

/** Simula a alguien que responde bien hasta `level` (incluido) y «No lo sé» por encima. */
function run(answer: (itemLevel: Level, id: string) => number, seed = "semilla") {
  const answers: FullAnswers = {};
  for (let i = 0; i < 60; i++) {
    const { level, items } = nextItems(answers, seed);
    if (!level) break;
    for (const it of items) answers[it.id] = answer(it.level, it.id);
  }
  return answers;
}
const knows = (top: Level | null) => (l: Level) => (top && LEVELS.indexOf(l) <= LEVELS.indexOf(top) ? 0 : -1);

describe("banco de la evaluación completa", () => {
  it("10 preguntas por nivel con 3-3-2-2 por habilidad, sin ids repetidos", () => {
    expect(new Set(FULL_ITEMS.map((i) => i.id)).size).toBe(FULL_ITEMS.length);
    for (const l of LEVELS) {
      const at = FULL_ITEMS.filter((i) => i.level === l);
      expect(at.length).toBe(10);
      expect(at.filter((i) => i.skill === "grammar").length).toBe(3);
      expect(at.filter((i) => i.skill === "vocab").length).toBe(3);
      expect(at.filter((i) => i.skill === "reading" && i.passage).length).toBe(2);
      expect(at.filter((i) => i.skill === "listening" && i.audio).length).toBe(2);
    }
  });
  it("al navegador no va la respuesta y las opciones se barajan", () => {
    const p = publicItem(FULL_ITEMS[0], "x");
    expect(p).not.toHaveProperty("answer");
    expect(p.options.map((o) => o.value).sort()).toEqual([0, 1, 2, 3]);
  });
});

describe("evaluación adaptativa", () => {
  it.each(LEVELS)("quien domina hasta %s queda en %s", (top) => {
    const answers = run(knows(top));
    expect(receptiveLevel(answers)).toBe(top);
    expect(Object.keys(answers).length).toBeLessThanOrEqual(30);
  });
  it("quien no sabe nada queda antes de A1", () => {
    expect(receptiveLevel(run(knows(null)))).toBe("PRE_A1");
  });
  it("un nivel dudoso (3 o 4 de 6) se amplía a 10 preguntas", () => {
    const ids = FULL_ITEMS.filter((i) => i.level === "A2").map((i) => i.id);
    const a: FullAnswers = {};
    // 4 bien y 2 mal en el bloque inicial
    const { items } = nextItems({}, "s");
    items.forEach((it, n) => (a[it.id] = n < 4 ? 0 : 1));
    expect(decide("A2", a)).toBe("more");
    const more = nextItems(a, "s");
    expect(more.level).toBe("A2");
    expect(more.items.length).toBe(4);
    expect(more.items.every((i) => ids.includes(i.id))).toBe(true);
  });
  it("adivinar al azar no da un nivel alto", () => {
    let high = 0;
    for (let s = 0; s < 200; s++) {
      const answers = run(() => Math.floor(Math.random() * 4), `azar-${s}`);
      if (ratedIndex(receptiveLevel(answers)) >= ratedIndex("B1")) high++;
    }
    expect(high / 200).toBeLessThan(0.05);
  });
  it("cada habilidad tiene su propio nivel", () => {
    // Domina todo hasta B1 menos la escucha, que falla desde A2
    const answers = run((l, id) => {
      const it = FULL_ITEMS.find((i) => i.id === id)!;
      if (it.skill === "listening" && LEVELS.indexOf(l) >= 1) return -1;
      return LEVELS.indexOf(l) <= 2 ? 0 : -1;
    });
    expect(skillLevel("grammar", answers)).toBe("B1");
    expect(ratedIndex(skillLevel("listening", answers))).toBeLessThan(ratedIndex("B1"));
  });
});

describe("nivel general", () => {
  it("la comprensión pesa el doble; omitir hablar y escribir baja el nivel", () => {
    expect(overallLevel("B1", "B1", "B1")).toBe("B1");
    expect(overallLevel("B2", "B1", "B1")).toBe("B2"); // (6+2+2)/4 = 2.5 → B2
    expect(overallLevel("B1", "PRE_A1", "PRE_A1")).toBe("A2"); // (4-1-1)/4 = 0.5 → A2
    expect(overallLevel("B1", "A1", "PRE_A1")).toBe("A2");
    expect(overallLevel("A2", "PRE_A1", "PRE_A1")).toBe("A1"); // (2-2)/4 = 0
    expect(overallLevel("PRE_A1", "PRE_A1", "A1")).toBe("PRE_A1");
    expect(ratedAt(-0.75)).toBe("PRE_A1");
  });
});
