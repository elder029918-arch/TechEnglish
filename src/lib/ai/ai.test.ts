import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("server-only", () => ({}));
const { aiProvider } = await import("./index");
const { chooseFlashModel, geminiSchema } = await import("./gemini");

describe("aiProvider", () => {
  it("elige Gemini si hay su clave, Claude si no, y respeta AI_PROVIDER", () => {
    expect(aiProvider({ GEMINI_API_KEY: "x" })).toBe("gemini");
    expect(aiProvider({ ANTHROPIC_API_KEY: "x" })).toBe("anthropic");
    expect(aiProvider({ GEMINI_API_KEY: "x", ANTHROPIC_API_KEY: "y", AI_PROVIDER: "anthropic" })).toBe("anthropic");
  });
});

describe("geminiSchema", () => {
  it("convierte zod a JSON Schema sin $schema", () => {
    const s = geminiSchema(z.object({ level: z.enum(["A1", "A2"]), tips: z.array(z.string()) }));
    expect(s.$schema).toBeUndefined();
    expect(s.type).toBe("object");
    expect(s.required).toEqual(["level", "tips"]);
  });
});

describe("chooseFlashModel", () => {
  it("elige el Flash estable más nuevo y descarta imagen, audio y vistas previas", () => {
    const names = [
      "models/gemini-2.0-flash",
      "models/gemini-2.5-flash",
      "models/gemini-2.5-flash-lite",
      "models/gemini-3.5-flash-preview",
      "models/gemini-3-flash",
      "models/gemini-3-flash-image",
      "models/gemini-3-pro",
      "models/text-embedding-004",
    ];
    expect(chooseFlashModel(names)).toBe("gemini-3-flash");
    expect(chooseFlashModel(["models/gemini-2.5-flash-lite", "models/gemini-9-flash-preview"])).toBe("gemini-2.5-flash-lite");
    expect(chooseFlashModel(["models/gemini-3-pro"])).toBeUndefined();
  });
});
