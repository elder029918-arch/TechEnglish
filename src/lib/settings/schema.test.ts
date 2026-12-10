import { describe, expect, it } from "vitest";
import { parseSettings } from "./schema";

const valid = { severity: "DURO", maxAttempts: "3", timeZone: "America/Bogota", level: "A2", dailyGoalMinutes: "480" };

describe("parseSettings", () => {
  it("acepta valores válidos y convierte números", () => {
    const r = parseSettings(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toEqual({ severity: "DURO", maxAttempts: 3, timeZone: "America/Bogota", level: "A2", dailyGoalMinutes: 480, focus: "MIXED", easyMode: false });
  });
  it("modo fácil: la casilla marcada llega como «on»", () => {
    const r = parseSettings({ ...valid, easyMode: "on" });
    expect(r.success && r.data.easyMode).toBe(true);
  });
  it("la edad es opcional, se convierte a número y se limita entre 6 y 99", () => {
    const ok = parseSettings({ ...valid, age: "13" });
    expect(ok.success && ok.data.age).toBe(13);
    const empty = parseSettings({ ...valid, age: "" });
    expect(empty.success && empty.data.age).toBeUndefined();
    expect(parseSettings({ ...valid, age: "5" }).success).toBe(false);
    expect(parseSettings({ ...valid, age: "100" }).success).toBe(false);
  });
  it("rechaza severidad inválida con mensaje en español", () => {
    const r = parseSettings({ ...valid, severity: "brutal" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.errors.severity).toMatch(/severidad/i);
  });
  it("rechaza zona horaria inexistente", () => {
    expect(parseSettings({ ...valid, timeZone: "Marte/Olympus" }).success).toBe(false);
  });
  it("limita intentos entre 0 y 10 y meta entre 30 y 720 min", () => {
    expect(parseSettings({ ...valid, maxAttempts: "11" }).success).toBe(false);
    expect(parseSettings({ ...valid, maxAttempts: "0" }).success).toBe(true);
    expect(parseSettings({ ...valid, dailyGoalMinutes: "10" }).success).toBe(false);
  });
});
