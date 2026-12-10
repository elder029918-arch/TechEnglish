import { describe, expect, it } from "vitest";
import {
  SEVERITIES,
  vocabScold, listeningScold,
  fallbackScold,
  isSeverity,
  praise,
  scoldingInstructions,
  shouldRevealAnswer,
} from "./persona";

const BANNED = ["idiota", "estúpido", "estupido", "imbécil", "imbecil", "inútil", "inutil", "tonto", "burro"];

describe("scoldingInstructions", () => {
  it("devuelve instrucciones distintas por severidad", () => {
    const texts = SEVERITIES.map(scoldingInstructions);
    expect(new Set(texts).size).toBe(3);
  });
  it("todas exigen repetir hasta hacerlo bien y explicar en español", () => {
    for (const s of SEVERITIES) {
      const t = scoldingInstructions(s).toLowerCase();
      expect(t).toContain("repetir");
      expect(t).toContain("español");
    }
  });
  it("todas prohíben insultar a la persona", () => {
    for (const s of SEVERITIES) {
      expect(scoldingInstructions(s).toLowerCase()).toContain("nunca insultes");
    }
  });
});

describe("shouldRevealAnswer", () => {
  it("no revela antes de agotar los intentos", () => {
    expect(shouldRevealAnswer(1, 3)).toBe(false);
    expect(shouldRevealAnswer(2, 3)).toBe(false);
  });
  it("revela al llegar al máximo", () => {
    expect(shouldRevealAnswer(3, 3)).toBe(true);
    expect(shouldRevealAnswer(4, 3)).toBe(true);
  });
  it("con máximo 0 nunca revela (modo sin piedad)", () => {
    expect(shouldRevealAnswer(50, 0)).toBe(false);
  });
});

describe("fallbackScold", () => {
  it("sube el tono con la severidad y menciona el número de errores", () => {
    expect(fallbackScold("SUAVE", 2)).toContain("2");
    expect(fallbackScold("DURO", 2)).toContain("2");
    expect(fallbackScold("DURO", 2)).not.toBe(fallbackScold("SUAVE", 2));
  });
  it("usa singular con un solo error", () => {
    expect(fallbackScold("FIRME", 1)).toMatch(/1 error\b/);
  });
  it("con muchos intentos fallidos el regaño DURO es más fuerte", () => {
    expect(fallbackScold("DURO", 1, 3)).not.toBe(fallbackScold("DURO", 1, 1));
  });
  it("nunca contiene insultos", () => {
    for (const s of SEVERITIES) {
      for (let a = 1; a <= 5; a++) {
        const t = fallbackScold(s, 3, a).toLowerCase();
        for (const w of BANNED) expect(t).not.toContain(w);
      }
    }
  });
});

describe("praise / isSeverity", () => {
  it("felicita al lograrlo, mencionando los intentos si fueron varios", () => {
    expect(praise(3)).toContain("3");
  });
  it("valida severidades", () => {
    expect(isSeverity("DURO")).toBe(true);
    expect(isSeverity("brutal")).toBe(false);
  });
});

describe("vocabScold", () => {
  it("sube de tono en modo Duro y menciona el significado desde el 2.º intento", () => {
    expect(vocabScold("DURO", 1, "cortafuegos")).toBe("¡Mal! Esa no es. Otra vez.");
    expect(vocabScold("DURO", 2, "cortafuegos")).toContain("«cortafuegos»");
    expect(vocabScold("DURO", 4, "cortafuegos")).toContain("Tranquilo"); // desde el 3.er intento, calma
    expect(vocabScold("SUAVE", 1, "x")).toBe("Casi. Inténtalo otra vez.");
  });
});

describe("listeningScold", () => {
  it("cuenta las palabras mal y sube de tono en modo Duro", () => {
    expect(listeningScold("DURO", 1, 2)).toBe("¡Mal! 2 palabras mal. Así no entiendes a un cliente. Otra vez.");
    expect(listeningScold("DURO", 3, 1)).toContain("Tranquilo");
    expect(listeningScold("SUAVE", 1, 1)).toContain("1 palabra mal");
    for (const s of SEVERITIES) for (let a = 1; a <= 4; a++) for (const w of BANNED) expect(listeningScold(s, a, 2).toLowerCase()).not.toContain(w);
  });
});

describe("frases del DT para jóvenes", () => {
  it("hay al menos 6 de ánimo y 6 de reintento, todas amables", async () => {
    const { YOUTH_PRAISE, YOUTH_RETRY, youthPhrase } = await import("./persona");
    expect(YOUTH_PRAISE.length).toBeGreaterThanOrEqual(6);
    expect(YOUTH_RETRY.length).toBeGreaterThanOrEqual(6);
    for (const p of [...YOUTH_PRAISE, ...YOUTH_RETRY]) expect(p).not.toMatch(/mal\b|¡no!|error/i);
    expect(youthPhrase(YOUTH_PRAISE, 0)).toBe(YOUTH_PRAISE[0]);
    expect(youthPhrase(YOUTH_PRAISE, YOUTH_PRAISE.length + 2)).toBe(YOUTH_PRAISE[2]);
  });
});
