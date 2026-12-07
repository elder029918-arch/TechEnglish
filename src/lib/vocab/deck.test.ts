import { describe, expect, it } from "vitest";
import { clozeExample, DECK, levelOrder, pickNewEntries } from "./deck";

describe("mazo", () => {
  it("15 palabras por nivel, sin duplicados y el ejemplo contiene el término", () => {
    for (const lvl of ["A1", "A2", "B1", "B2", "C1"]) expect(DECK.filter((d) => d.level === lvl)).toHaveLength(15);
    expect(new Set(DECK.map((d) => d.term.toLowerCase())).size).toBe(DECK.length);
    for (const d of DECK) expect(d.example.toLowerCase()).toContain(d.term.toLowerCase());
  });
});

describe("pickNewEntries", () => {
  it("empieza por tu nivel, sigue con los superiores y deja los inferiores al final", () => {
    expect(levelOrder("B1")).toEqual(["B1", "B2", "C1", "A2", "A1"]);
    const picked = pickNewEntries("C1", [], 20);
    expect(picked.slice(0, 15).every((d) => d.level === "C1")).toBe(true);
    expect(picked.slice(15).every((d) => d.level === "B2")).toBe(true);
  });
  it("salta las que ya tienes (sin importar mayúsculas) y respeta el límite", () => {
    const picked = pickNewEntries("A1", ["Keyboard", "screen"], 3);
    expect(picked.map((d) => d.term)).toEqual(["mouse", "printer", "laptop"]);
    expect(pickNewEntries("A1", [], 0)).toEqual([]);
  });
});

describe("clozeExample", () => {
  it("oculta el término en el ejemplo", () => {
    expect(clozeExample("The Firewall is blocking it.", "firewall")).toBe("The ________ is blocking it.");
    expect(clozeExample("Hello", "bye")).toBe("Hello");
  });
});
