import { describe, expect, it } from "vitest";
import { normalizeWord, tokenize, wordDiff } from "./diff";

describe("tokenize / normalizeWord", () => {
  it("separa palabras y quita puntuación al normalizar", () => {
    expect(tokenize("  Hello,  how are you? ")).toEqual(["Hello,", "how", "are", "you?"]);
    expect(normalizeWord("You?")).toBe("you");
    expect(normalizeWord("don't")).toBe("don't");
    expect(normalizeWord("Don’t")).toBe("don't");
  });
});

describe("wordDiff", () => {
  it("marca todo igual cuando coinciden (ignorando mayúsculas y puntuación)", () => {
    const d = wordDiff("hello how are you", "Hello, how are you?");
    expect(d.every((t) => t.type === "same")).toBe(true);
    expect(d.map((t) => t.text).join(" ")).toBe("Hello, how are you?");
  });

  it("detecta palabras faltantes, sobrantes y cambiadas", () => {
    const d = wordDiff("I have problem with the my printer", "I have a problem with my printer");
    expect(d).toEqual([
      { type: "same", text: "I" },
      { type: "same", text: "have" },
      { type: "add", text: "a" },
      { type: "same", text: "problem" },
      { type: "same", text: "with" },
      { type: "del", text: "the" },
      { type: "same", text: "my" },
      { type: "same", text: "printer" },
    ]);
  });

  it("funciona con textos vacíos", () => {
    expect(wordDiff("", "")).toEqual([]);
    expect(wordDiff("", "hi there")).toEqual([
      { type: "add", text: "hi" },
      { type: "add", text: "there" },
    ]);
    expect(wordDiff("hi", "")).toEqual([{ type: "del", text: "hi" }]);
  });
});
