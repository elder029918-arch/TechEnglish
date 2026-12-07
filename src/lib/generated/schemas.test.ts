import { describe, expect, it } from "vitest";
import { mockGenerate, mockVocab } from "./mock";
import { buildGenPrompt, isUsable, normalizeListening, normalizeReading, normalizeVocab, type GenData } from "./schemas";

describe("contenido generado", () => {
  it("descarta frases sin hueco, con cifras o corchetes rotos", () => {
    const out = normalizeListening({
      sentences: [
        { marked: "I [live] here.", es: "Vivo aquí." },
        { marked: "No blanks here.", es: "x" },
        { marked: "It costs [5] dollars.", es: "x" },
        { marked: "Broken [bracket here.", es: "x" },
      ],
    });
    expect(out.sentences.map((s) => s.marked)).toEqual(["I [live] here."]);
  });

  it("lectura: glosario solo con términos del texto y preguntas con 3 distractores", () => {
    const r = normalizeReading({
      kind: "Correo",
      title: " Hi ",
      paragraphs: ["Anna has a quiet flat."],
      glossary: [{ term: "quiet", es: "tranquilo" }, { term: "noisy", es: "ruidoso" }],
      questions: [
        { q: "A?", correct: "Yes", wrong: ["No", "Maybe", "Never"], explain: "x" },
        { q: "B?", correct: "Yes", wrong: ["No", "Yes"], explain: "x" },
      ],
    });
    expect(r.title).toBe("Hi");
    expect(r.glossary.map((g) => g.term)).toEqual(["quiet"]);
    expect(r.questions).toHaveLength(1);
  });

  it("vocabulario: sin repetidas y el ejemplo contiene el término", () => {
    const words = normalizeVocab(
      { words: [
        { term: "kitchen", meaningEs: "cocina", example: "The kitchen is big.", category: "Casa" },
        { term: "Bread", meaningEs: "pan", example: "I buy bread.", category: "Comida" },
        { term: "sofa", meaningEs: "sofá", example: "Sit down.", category: "Casa" },
      ] },
      new Set(["kitchen"]),
    );
    expect(words.map((w) => w.term)).toEqual(["Bread"]);
  });

  it("los mocks son utilizables y el prompt pide no repetir", () => {
    for (const k of ["LISTENING", "READING", "WRITING", "SCENARIO"] as const) {
      const d = mockGenerate(k, "general", 0) as GenData[typeof k];
      expect(isUsable(k, k === "READING" ? normalizeReading(d as GenData["READING"]) : d)).toBe(true);
    }
    expect(mockVocab("it", 1).words).toHaveLength(15);
    expect(buildGenPrompt("READING", "B1", "general", ["Old title"])).toContain("Old title");
  });
});
