import { describe, expect, it } from "vitest";
import { clozeExample, DECK, deckFor, levelOrder, pickNewEntries } from "./deck";

describe("mazo", () => {
  it("15 palabras por nivel, sin duplicados y el ejemplo contiene el término", () => {
    for (const lvl of ["A1", "A2", "B1", "B2", "C1"]) {
      expect(DECK.filter((d) => d.level === lvl && d.topic !== "general")).toHaveLength(15);
      expect(DECK.filter((d) => d.level === lvl && d.topic === "general")).toHaveLength(15);
    }
    expect(new Set(DECK.map((d) => d.term.toLowerCase())).size).toBe(DECK.length);
    for (const d of DECK) expect(d.example.toLowerCase()).toContain(d.term.toLowerCase());
  });
});

describe("pickNewEntries", () => {
  it("empieza por tu nivel, sigue con los superiores y deja los inferiores al final", () => {
    expect(levelOrder("B1")).toEqual(["B1", "B2", "C1", "A2", "A1"]);
    const picked = pickNewEntries("C1", [], 20, deckFor("IT"));
    expect(picked.slice(0, 15).every((d) => d.level === "C1")).toBe(true);
    expect(picked.slice(15).every((d) => d.level === "B2")).toBe(true);
  });
  it("salta las que ya tienes (sin importar mayúsculas) y respeta el límite", () => {
    const picked = pickNewEntries("A1", ["Keyboard", "screen"], 3, deckFor("IT"));
    expect(picked.map((d) => d.term)).toEqual(["mouse", "printer", "laptop"]);
    expect(pickNewEntries("A1", [], 0)).toEqual([]);
  });
});

describe("deckFor", () => {
  it("filtra por enfoque y en mixto intercala TI y general", () => {
    expect(deckFor("IT").every((d) => d.topic !== "general")).toBe(true);
    expect(deckFor("GENERAL").every((d) => d.topic === "general")).toBe(true);
    const mixed = pickNewEntries("A1", [], 4, deckFor("MIXED"));
    expect(mixed.map((d) => d.topic ?? "it")).toEqual(["it", "general", "it", "general"]);
  });
});

describe("clozeExample", () => {
  it("oculta el término en el ejemplo", () => {
    expect(clozeExample("The Firewall is blocking it.", "firewall")).toBe("The ________ is blocking it.");
    expect(clozeExample("Hello", "bye")).toBe("Hello");
  });
});
