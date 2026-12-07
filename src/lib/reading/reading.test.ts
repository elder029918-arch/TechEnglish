import { describe, expect, it } from "vitest";
import { markGlossary, READING_TEXTS, shuffledOptions } from "./texts";

describe("textos de lectura", () => {
  it("2 por nivel, ids únicos, 3 preguntas y todo el glosario aparece en el texto", () => {
    for (const lvl of ["A1", "A2", "B1", "B2", "C1"]) expect(READING_TEXTS.filter((t) => t.level === lvl && t.topic !== "general")).toHaveLength(2);
    expect(new Set(READING_TEXTS.map((t) => t.id)).size).toBe(READING_TEXTS.length);
    for (const t of READING_TEXTS) {
      expect(t.questions).toHaveLength(3);
      const body = t.paragraphs.join(" ").toLowerCase();
      for (const g of t.glossary) expect(body, `${t.id}: ${g.term}`).toContain(g.term.toLowerCase());
      for (const q of t.questions) expect(new Set(q.options).size).toBe(4);
    }
  });
});

describe("markGlossary", () => {
  it("marca términos sin distinguir mayúsculas y prefiere el más largo", () => {
    const parts = markGlossary("Open a ticket at the Help Desk.", ["help desk", "open a ticket", "ticket"]);
    expect(parts.filter((p) => p.term).map((p) => [p.text, p.term])).toEqual([
      ["Open a ticket", "open a ticket"],
      ["Help Desk", "help desk"],
    ]);
    expect(parts.map((p) => p.text).join("")).toBe("Open a ticket at the Help Desk.");
  });
});

describe("shuffledOptions", () => {
  it("es determinista y conserva el índice original", () => {
    const a = shuffledOptions("x", 0, ["a", "b", "c", "d"]);
    expect(a).toEqual(shuffledOptions("x", 0, ["a", "b", "c", "d"]));
    expect(a.map((o) => o.value).sort()).toEqual([0, 1, 2, 3]);
  });
});
