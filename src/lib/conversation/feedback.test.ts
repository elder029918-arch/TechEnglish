import { describe, expect, it } from "vitest";
import { callMinutes, isAcceptable, matchesAccepted, nextStep, normalizeFeedback, turnRequestSchema, type TurnFeedback } from "./feedback";

const base: TurnFeedback = {
  corrected: "I have a problem.",
  natural: "I'm having an issue.",
  errors: [],
  acceptable: true,
  scold: "",
  customer_reply: "  Sure,   tell me more. ",
  call_resolved: false,
};

const err = (category: TurnFeedback["errors"][number]["category"], original = "x", correction = "y") => ({
  category,
  original,
  correction,
  explanation: "Explicación",
});

describe("isAcceptable", () => {
  it("Duro y Firme exigen cero errores", () => {
    expect(isAcceptable([], "DURO")).toBe(true);
    expect(isAcceptable([err("TONE")], "DURO")).toBe(false);
    expect(isAcceptable([err("TONE")], "FIRME")).toBe(false);
  });
  it("Suave tolera un solo error menor (tono o fluidez)", () => {
    expect(isAcceptable([err("TONE")], "SUAVE")).toBe(true);
    expect(isAcceptable([err("GRAMMAR")], "SUAVE")).toBe(false);
    expect(isAcceptable([err("TONE", "a", "b"), err("FLUENCY", "c", "d")], "SUAVE")).toBe(false);
  });
});

describe("normalizeFeedback", () => {
  it("la app decide si pasa, aunque el modelo diga lo contrario", () => {
    const fb = normalizeFeedback({ ...base, acceptable: true, errors: [err("ARTICLES", "have problem", "have a problem")] }, "DURO", 1);
    expect(fb.acceptable).toBe(false);
    expect(fb.scold).toMatch(/1 error/); // usa el regaño local si el modelo no mandó uno
  });

  it("sin errores pasa, aunque el modelo diga que no, y felicita", () => {
    const fb = normalizeFeedback({ ...base, acceptable: false, scold: "¡Mal!" }, "DURO", 3);
    expect(fb.acceptable).toBe(true);
    expect(fb.scold).toBe("¡Por fin! Correcto en 3 intentos. Sigue así.");
  });

  it("conserva el regaño del modelo cuando hay errores", () => {
    const fb = normalizeFeedback({ ...base, errors: [err("GRAMMAR")], scold: " ¡No!  Repite. " }, "DURO", 1);
    expect(fb.scold).toBe("¡No! Repite.");
  });

  it("descarta errores vacíos, falsos (igual a la corrección) y duplicados; máximo 6", () => {
    const many = Array.from({ length: 10 }, (_, i) => err("GRAMMAR", `a${i}`, `b${i}`));
    const fb = normalizeFeedback(
      {
        ...base,
        errors: [err("SPELLING", "", ""), err("GRAMMAR", "Hello", "hello"), err("VOCABULARY", "x", "y"), err("VOCABULARY", " X ", "Y"), ...many],
      },
      "FIRME",
      1,
    );
    expect(fb.errors).toHaveLength(6);
    expect(fb.errors[0]).toMatchObject({ category: "VOCABULARY", original: "x" });
    expect(fb.errors.filter((e) => e.original.toLowerCase() === "x")).toHaveLength(1);
  });

  it("limpia espacios y solo cierra la llamada si el turno pasa", () => {
    expect(normalizeFeedback(base, "DURO", 1).customer_reply).toBe("Sure, tell me more.");
    expect(normalizeFeedback({ ...base, call_resolved: true, errors: [err("GRAMMAR")] }, "DURO", 1).call_resolved).toBe(false);
    expect(normalizeFeedback({ ...base, call_resolved: true }, "DURO", 1).call_resolved).toBe(true);
  });
});

describe("nextStep", () => {
  const two = [err("GRAMMAR", "a", "b"), err("ARTICLES", "c", "d")];
  it("avanza cuando está bien", () => {
    expect(nextStep({ acceptable: true, call_resolved: true, errors: [] }, 2, 3)).toEqual({ kind: "advance", resolved: true });
  });
  it("repite; permite saltar al agotar intentos (0 = nunca, salvo el tope de paciencia)", () => {
    expect(nextStep({ acceptable: false, call_resolved: false, errors: two }, 1, 3)).toEqual({ kind: "retry", attemptNo: 2, canSkip: false });
    expect(nextStep({ acceptable: false, call_resolved: false, errors: two }, 3, 3)).toEqual({ kind: "retry", attemptNo: 4, canSkip: true });
    expect(nextStep({ acceptable: false, call_resolved: false, errors: two }, 3, 0)).toEqual({ kind: "retry", attemptNo: 4, canSkip: false });
  });
  it("desde el 4.º intento basta con un solo error; en el 5.º sigue sola", () => {
    expect(nextStep({ acceptable: false, call_resolved: false, errors: [two[0]] }, 4, 0)).toEqual({ kind: "advance", resolved: false, forgiven: true });
    expect(nextStep({ acceptable: false, call_resolved: false, errors: two }, 4, 0).kind).toBe("retry");
    expect(nextStep({ acceptable: false, call_resolved: false, errors: two }, 5, 0)).toEqual({ kind: "advance", resolved: false, forgiven: true });
  });
  it("modo fácil: sigue sola en el 3.er intento", () => {
    expect(nextStep({ acceptable: false, call_resolved: false, errors: two }, 3, 0, true).kind).toBe("advance");
  });
});

describe("respuestas habladas", () => {
  it("ignora errores de solo puntuación o mayúsculas", () => {
    const fb = normalizeFeedback({ ...base, errors: [err("GRAMMAR", "hello sir", "Hello, sir.")] }, "DURO", 1, { utterance: "hello sir", inputMode: "voice" });
    expect(fb.errors).toEqual([]);
    expect(fb.acceptable).toBe(true);
    expect(fb.corrected).toBe("hello sir");
  });
  it("por voz no corrige ortografía ni puntuación", () => {
    const fb = normalizeFeedback(
      { ...base, errors: [err("SPELLING", "recieve", "receive"), err("GRAMMAR", "its", "it's"), { ...err("TONE", "ok", "okay"), explanation: "Falta la coma después de okay." }] },
      "DURO",
      1,
      { utterance: "x", inputMode: "voice" },
    );
    expect(fb.errors.map((e) => e.category)).toEqual(["GRAMMAR"]);
  });
  it("si dice la versión natural o una sugerencia, no se corrige otra vez", () => {
    const raw = { ...base, errors: [err("VOCABULARY", "issue", "problem")] };
    const fb = normalizeFeedback(raw, "DURO", 2, { utterance: "i'm having an issue", inputMode: "voice", accept: ["I'm having an issue."] });
    expect(fb.acceptable).toBe(true);
    expect(matchesAccepted("could you please restart the computer now", ["Could you please restart your computer now?"])).toBe(true);
    expect(matchesAccepted("restart it", ["Could you please restart your computer now?"])).toBe(false);
  });
  it("modo fácil tolera un error", () => {
    expect(normalizeFeedback({ ...base, errors: [err("GRAMMAR", "a", "b")] }, "DURO", 1, { easy: true }).acceptable).toBe(true);
  });
});

describe("callMinutes", () => {
  it("redondea hacia arriba con mínimo 1 y máximo 120", () => {
    expect(callMinutes(0, 0)).toBe(0);
    expect(callMinutes(0, 20_000)).toBe(1);
    expect(callMinutes(0, 61_000)).toBe(2);
    expect(callMinutes(0, 10 * 3600_000)).toBe(120);
    expect(callMinutes(5000, 1000)).toBe(0);
  });
});

describe("turnRequestSchema", () => {
  it("rechaza textos vacíos o demasiado largos", () => {
    const ok = { scenarioId: "vpn", history: [], utterance: " Hello ", attemptNo: 1 };
    expect(turnRequestSchema.parse(ok).utterance).toBe("Hello");
    expect(turnRequestSchema.safeParse({ ...ok, utterance: "   " }).success).toBe(false);
    expect(turnRequestSchema.safeParse({ ...ok, utterance: "a".repeat(601) }).success).toBe(false);
  });
});
