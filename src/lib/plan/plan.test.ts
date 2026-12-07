import { describe, expect, it } from "vitest";
import { buildPlan, nextBlock, planProgress } from "./plan";

const sum = (b: { minutes: number }[]) => b.reduce((a, x) => a + x.minutes, 0);

describe("buildPlan", () => {
  it("reparte la meta en mañana y tarde, en bloques de máximo 60 min", () => {
    const p = buildPlan({ goalMinutes: 480, weak: [], examDue: false });
    expect(Math.abs(sum(p) - 480)).toBeLessThanOrEqual(25);
    expect(p.every((b) => b.minutes <= 60 && b.minutes >= 5)).toBe(true);
    expect(p[0]).toMatchObject({ shift: "mañana", module: "VOCABULARY" });
    expect(p.some((b) => b.shift === "tarde" && b.module === "CONVERSATION")).toBe(true);
  });
  it("las habilidades débiles reciben más tiempo, con el motivo", () => {
    const base = buildPlan({ goalMinutes: 120, weak: [], examDue: false });
    const weak = buildPlan({ goalMinutes: 120, weak: ["listening", "reading"], examDue: false });
    const mins = (p: typeof base, m: string) => sum(p.filter((b) => b.module === m));
    expect(mins(weak, "LISTENING")).toBeGreaterThan(mins(base, "LISTENING"));
    expect(weak.find((b) => b.module === "READING")!.reason).toContain("lectura");
  });
  it("si toca examen, va primero (30 min)", () => {
    const p = buildPlan({ goalMinutes: 60, weak: [], examDue: true });
    expect(p[0]).toMatchObject({ module: "EXAM", minutes: 30 });
  });
});

describe("planProgress / nextBlock", () => {
  it("llena los bloques de cada módulo en orden y elige el siguiente del turno", () => {
    const blocks = buildPlan({ goalMinutes: 480, weak: [], examDue: false });
    const prog = planProgress(blocks, { VOCABULARY: 1000, LISTENING: 10 });
    expect(prog.filter((b) => b.module === "VOCABULARY").every((b) => b.complete)).toBe(true);
    const listening = prog.find((b) => b.module === "LISTENING")!;
    expect(listening.done).toBe(10);
    expect(nextBlock(prog, "mañana")!.module).toBe("LISTENING");
    expect(nextBlock(prog, "tarde")!.shift).toBe("tarde");
  });
});
