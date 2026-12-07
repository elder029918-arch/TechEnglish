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

describe("cadena de IA gratuitas", async () => {
  const { providerChain, runChain, AllProvidersFailedError, aiErrorMessage } = await import("./index");
  const { extractJson, CompatHttpError } = await import("./openaiCompat");
  it("Gemini → Groq → Cloudflare; Claude solo si se pide o no hay gratuitas", () => {
    const all = { GEMINI_API_KEY: "a", GROQ_API_KEY: "b", CLOUDFLARE_ACCOUNT_ID: "c", CLOUDFLARE_API_TOKEN: "d", ANTHROPIC_API_KEY: "e" };
    expect(providerChain(all)).toEqual(["gemini", "groq", "cloudflare"]);
    expect(providerChain({ ...all, AI_PROVIDER: "groq" })).toEqual(["groq", "gemini", "cloudflare"]);
    expect(providerChain({ GROQ_API_KEY: "b", CLOUDFLARE_ACCOUNT_ID: "c" })).toEqual(["groq"]);
    expect(providerChain({ ANTHROPIC_API_KEY: "e" })).toEqual(["anthropic"]);
  });
  it("si una falla pasa a la siguiente; si todas fallan por cupo, lo dice", async () => {
    const seen: string[] = [];
    const r = await runChain(["gemini", "groq"], async (p) => {
      seen.push(p);
      if (p === "gemini") throw new Error("503");
      return "ok";
    });
    expect(r).toBe("ok");
    expect(seen).toEqual(["gemini", "groq"]);
    const err = await runChain(["groq", "cloudflare"], async (p) => {
      throw new CompatHttpError(p as "groq", 429, "rate");
    }).catch((e) => e);
    expect(err).toBeInstanceOf(AllProvidersFailedError);
    expect(aiErrorMessage(err)).toContain("todas las IA");
  });
  it("extrae el JSON aunque venga con ```json o texto", () => {
    expect(extractJson('Sure!\n```json\n{"ok": true}\n```')).toEqual({ ok: true });
  });
});
