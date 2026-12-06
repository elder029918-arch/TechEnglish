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
