import { describe, expect, it } from "vitest";
import { buildSystemPrompt, buildTurnMessage } from "./prompt";
import { scenarioById } from "./scenarios";

const vpn = scenarioById("vpn")!;

describe("buildSystemPrompt", () => {
  it("incluye escenario, nivel y tono de regaño", () => {
    const p = buildSystemPrompt(vpn, "A2", "DURO");
    expect(p).toContain("current level A2");
    expect(p).toContain(vpn.problem);
    expect(p).toContain("short, simple sentences");
    expect(p).toContain("sargento");
    expect(p).toContain("SPANISH");
  });
  it("cambia con el nivel y la severidad", () => {
    expect(buildSystemPrompt(vpn, "B2", "SUAVE")).toContain("idioms");
    expect(buildSystemPrompt(vpn, "B2", "SUAVE")).not.toContain("sargento");
  });
});

describe("buildTurnMessage", () => {
  it("arma la transcripción y marca el reintento", () => {
    const m = buildTurnMessage(
      { history: [{ role: "agent", text: "Hello, IT support." }, { role: "customer", text: "Hi." }], utterance: "what is the error?", attemptNo: 2, inputMode: "voice" },
      vpn.opener,
    );
    expect(m).toContain(`Customer: ${vpn.opener}\nAgent: Hello, IT support.\nCustomer: Hi.`);
    expect(m).toContain("(voice recognition)");
    expect(m).toContain("attempt number 2");
  });
  it("primer intento escrito no menciona reintentos", () => {
    const m = buildTurnMessage({ history: [], utterance: "Hi", attemptNo: 1, inputMode: "text" }, "Hello");
    expect(m).toContain("(typed text)");
    expect(m).not.toContain("attempt number");
  });
});

describe("ajustes de la corrección hablada", () => {
  it("prohíbe hablar de puntuación y pide variar el regaño", () => {
    const p = buildSystemPrompt(vpn, "B1", "DURO");
    expect(p).toContain("Never report or mention punctuation");
    expect(p).toContain("Vary the \"scold\"");
    expect(p).not.toContain("EASY MODE");
  });
  it("modo fácil: frases simples y solo lo básico", () => {
    const p = buildSystemPrompt(vpn, "B2", "DURO", true);
    expect(p).toContain("BEGINNER");
    expect(p).toContain("EASY MODE");
    expect(p).not.toContain("idioms");
  });
  it("da por buenas la corrección y la versión natural, y evita repetir el regaño", () => {
    const m = buildTurnMessage(
      { history: [], utterance: "i have a issue", attemptNo: 2, inputMode: "voice", accept: ["I have an issue.", "I'm having an issue."], prevScold: "¡Mal! Otra vez." },
      vpn.opener,
    );
    expect(m).toContain("- I'm having an issue.");
    expect(m).toContain("are CORRECT");
    expect(m).toContain('Your previous scold was: "¡Mal! Otra vez."');
  });
});

describe("jóvenes", () => {
  it("el prompt para jóvenes pide tono amable y vocabulario escolar", () => {
    const p = buildSystemPrompt(vpn, "A1", "SUAVE", false, true);
    expect(p).toContain("teenager");
    expect(p).toContain("school");
    expect(p).toContain("kind and encouraging");
    expect(p).toContain("nothing inappropriate");
  });
  it("sin el parámetro, el prompt no cambia", () => {
    expect(buildSystemPrompt(vpn, "A2", "DURO")).toBe(buildSystemPrompt(vpn, "A2", "DURO", false, false));
    expect(buildSystemPrompt(vpn, "A2", "DURO")).not.toContain("teenager");
  });
});
