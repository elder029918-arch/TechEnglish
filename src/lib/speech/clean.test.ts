import { describe, expect, it, vi } from "vitest";

vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => false } }));
const { cleanForSpeech, joinChunks } = await import("./index");

describe("cleanForSpeech", () => {
  it("quita emojis, comillas y marcas para que la voz no las lea", () => {
    expect(cleanForSpeech("¡Mal! 😤 Di «I have a problem» **ya**")).toBe("¡Mal! Di I have a problem ya");
    expect(cleanForSpeech("  🔥  ")).toBe("");
  });
});

describe("voz despacio", async () => {
  const { engineRate, slowChunks } = await import("./index");
  it("exagera la velocidad lenta y deja igual la normal", () => {
    expect(engineRate(0.7)).toBeCloseTo(0.52, 2);
    expect(engineRate(1)).toBe(1);
    expect(engineRate(0.3)).toBe(0.4);
  });
  it("divide la frase en grupos cortos", () => {
    expect(slowChunks("Please restart your computer now.")).toEqual(["Please restart", "your computer", "now."]);
    expect(slowChunks("Hello, can you hear me?")).toEqual(["Hello,", "can you", "hear me?"]);
    expect(slowChunks("printer")).toEqual(["printer"]);
  });
});

describe("joinChunks", () => {
  it("une los trozos dichos con pausas", () => {
    expect(joinChunks([" I deployed ", "", "the new release "])).toBe("I deployed the new release");
  });
});
