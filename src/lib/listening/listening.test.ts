import { describe, expect, it } from "vitest";
import { plainText, segments, SENTENCES } from "./bank";
import { canonical, checkBlanks, checkDictation } from "./check";

describe("banco de frases", () => {
  it("12 por nivel y tema, ids únicos, al menos un hueco y sin cifras", () => {
    for (const lvl of ["A1", "A2", "B1", "B2", "C1"]) {
      expect(SENTENCES.filter((x) => x.level === lvl && x.topic !== "general")).toHaveLength(12);
      expect(SENTENCES.filter((x) => x.level === lvl && x.topic === "general")).toHaveLength(12);
    }
    expect(new Set(SENTENCES.map((x) => x.id)).size).toBe(SENTENCES.length);
    for (const x of SENTENCES) {
      expect(segments(x.marked).some((g) => g.blank)).toBe(true);
      expect(x.marked).not.toMatch(/\d/);
    }
  });
  it("segments y plainText", () => {
    expect(segments("Please [restart] your [computer].")).toEqual([
      { text: "Please ", blank: false },
      { text: "restart", blank: true },
      { text: " your ", blank: false },
      { text: "computer", blank: true },
      { text: ".", blank: false },
    ]);
    expect(plainText("Please [restart] it.")).toBe("Please restart it.");
  });
});

describe("canonical", () => {
  it("expande contracciones y quita puntuación", () => {
    expect(canonical("I can't log in, it's locked!")).toBe("i can not log in it is locked");
    expect(canonical("We’ll follow up. I've done it")).toBe("we will follow up i have done it");
    expect(canonical("Wi-Fi")).toBe("wi fi");
  });
});

describe("checkDictation", () => {
  it("correcto aunque cambien mayúsculas, puntuación o contracciones", () => {
    const r = checkDictation("i cannot log in to my account", "I can't log in to my account.");
    expect(r.correct).toBe(true);
    expect(r.score).toBe(100);
  });
  it("marca palabras faltantes y sobrantes con su porcentaje", () => {
    const r = checkDictation("please restart computer now", "Please restart your computer.");
    expect(r.correct).toBe(false);
    expect(r.diff.filter((t) => t.type === "add").map((t) => t.text)).toEqual(["your"]);
    expect(r.diff.filter((t) => t.type === "del").map((t) => t.text)).toEqual(["now"]);
    expect(r.score).toBe(75);
  });
  it("una letra mal en palabras largas cuenta como bien con aviso", () => {
    const r = checkDictation("please restar your computer", "Please restart your computer.");
    expect(r.correct).toBe(true);
    expect(r.typos).toEqual(["restart"]);
  });
  it("vacío es 0 %", () => {
    expect(checkDictation("", "Hello there").score).toBe(0);
  });
});

describe("checkBlanks", () => {
  it("revisa cada hueco por separado", () => {
    expect(checkBlanks(["Restart", "computr", "x"], ["restart", "computer", "cable"])).toEqual([true, true, false]);
    expect(checkBlanks(["don't"], ["do not"])).toEqual([true]);
  });
});

import { pickSession, sessionBank } from "./session";

describe("pickSession", () => {
  it("sesión corta: 4 de su nivel + 1 del anterior, empezando por repaso", () => {
    const s = pickSession("B1", new Map());
    expect(s).toHaveLength(5);
    expect(s.filter((x) => x.level === "B1")).toHaveLength(4);
    expect(s.filter((x) => x.level === "A2")).toHaveLength(1);
    expect(s[0].level).toBe("A2");
  });
  it("A1 solo usa A1", () => {
    expect(pickSession("A1", new Map()).every((x) => x.level === "A1")).toBe(true);
  });
  it("prioriza las no dominadas y luego las más antiguas", () => {
    const h = new Map([
      ["a1-1", { mastered: 1, lastAt: 5 }],
      ["a1-2", { mastered: 0, lastAt: 9 }],
    ]);
    const ids = pickSession("A1", h, 12, sessionBank("IT")).map((x) => x.id);
    expect(ids.at(-1)).toBe("a1-1");
    expect(ids.indexOf("a1-2")).toBeGreaterThan(ids.indexOf("a1-12"));
  });
  it("mixto intercala TI y general; lo generado va primero", () => {
    const mixed = pickSession("A1", new Map(), 4, sessionBank("MIXED")).map((x) => x.topic ?? "it");
    expect(mixed).toEqual(["it", "general", "it", "general"]);
    const gen = { id: "gen-x-0", level: "A1" as const, marked: "A [new] one.", es: "x", topic: "general" as const };
    expect(pickSession("A1", new Map(), 4, sessionBank("GENERAL", [gen]))[0].id).toBe("gen-x-0");
    expect(sessionBank("GENERAL").every((x) => x.topic === "general")).toBe(true);
  });
});
