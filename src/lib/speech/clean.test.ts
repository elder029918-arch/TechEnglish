import { describe, expect, it, vi } from "vitest";

vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => false } }));
const { cleanForSpeech } = await import("./index");

describe("cleanForSpeech", () => {
  it("quita emojis, comillas y marcas para que la voz no las lea", () => {
    expect(cleanForSpeech("¡Mal! 😤 Di «I have a problem» **ya**")).toBe("¡Mal! Di I have a problem ya");
    expect(cleanForSpeech("  🔥  ")).toBe("");
  });
});
