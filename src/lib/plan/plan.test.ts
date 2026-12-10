import { describe, expect, it } from "vitest";
import { buildPlan, nextBlock, planProgress } from "./plan";

const sum = (b: { minutes: number }[]) => b.reduce((a, x) => a + x.minutes, 0);

describe("buildPlan", () => {
  it("reparte la meta en mañana y tarde, en bloques cortos que se alternan", () => {
    const p = buildPlan({ goalMinutes: 480, weak: [], examDue: false });
    expect(Math.abs(sum(p) - 480)).toBeLessThanOrEqual(25);
    expect(p.every((b) => b.minutes <= 20 && b.minutes >= 5)).toBe(true);
    expect(p[0]).toMatchObject({ shift: "mañana", module: "CHALLENGE", minutes: 5 });
    expect(p[1]).toMatchObject({ shift: "mañana", module: "VOCABULARY" });
    // Nunca dos bloques seguidos del mismo módulo en la mañana.
    const am = p.filter((b) => b.shift === "mañana").map((b) => b.module);
    expect(am.every((m, i) => i === 0 || m !== am[i - 1])).toBe(true);
    expect(p.some((b) => b.module === "REVIEW")).toBe(true);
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
    const prog = planProgress(blocks, { CHALLENGE: 100, VOCABULARY: 1000, LISTENING: 10 });
    expect(prog.filter((b) => b.module === "VOCABULARY").every((b) => b.complete)).toBe(true);
    const listening = prog.find((b) => b.module === "LISTENING")!;
    expect(listening.done).toBe(10);
    expect(nextBlock(prog, "mañana")!.module).toBe("LISTENING");
    expect(nextBlock(prog, "tarde")!.shift).toBe("tarde");
  });
});

describe("buildPlan por modo", () => {
  const args = { goalMinutes: 30, weak: [] as never[], examDue: false };
  it("modo camino: solo LESSON y VOCABULARY, unos 2/3 en lección y sin pasar la meta", () => {
    const p = buildPlan({ ...args, mode: "path" });
    expect(sum(p)).toBeLessThanOrEqual(30);
    expect(p.every((b) => b.module === "LESSON" || b.module === "VOCABULARY")).toBe(true);
    expect(sum(p.filter((b) => b.module === "LESSON")) / sum(p)).toBeGreaterThanOrEqual(0.6);
    expect(p.every((b) => b.minutes >= 5)).toBe(true);
    // El camino aparece en las dos mitades del día para que se vea al abrir la app a cualquier hora.
    expect(p.some((b) => b.shift === "mañana" && b.module === "LESSON")).toBe(true);
    expect(p.some((b) => b.shift === "tarde" && b.module === "LESSON")).toBe(true);
  });
  it("modo camino: el examen no sale aunque toque y nunca pasa de la meta", () => {
    for (const goal of [30, 45, 60, 120, 480]) {
      const p = buildPlan({ goalMinutes: goal, weak: [], examDue: true, mode: "path" });
      expect(sum(p), `meta ${goal}`).toBeLessThanOrEqual(goal);
      expect(p.some((b) => b.module === "EXAM")).toBe(false);
      expect(p.every((b) => b.minutes <= 20)).toBe(true);
    }
  });
  it("modo joven: sin INTERVIEW y sin pasar la meta", () => {
    for (const goal of [30, 60, 90, 480]) {
      const p = buildPlan({ goalMinutes: goal, weak: ["writing"], examDue: false, topError: "GRAMMAR", mode: "youth" });
      expect(sum(p), `meta ${goal}`).toBeLessThanOrEqual(goal);
      expect(p.some((b) => b.module === "INTERVIEW")).toBe(false);
      expect(p.every((b) => b.minutes >= 5 && b.minutes <= 20)).toBe(true);
    }
  });
  it("modo joven: con meta corta hay menos bloques", () => {
    const short = buildPlan({ ...args, mode: "youth" });
    const long = buildPlan({ ...args, goalMinutes: 120, mode: "youth" });
    expect(short.length).toBeLessThan(long.length);
    expect(short.some((b) => b.module === "CHALLENGE")).toBe(true);
  });
  it("modo joven: el examen solo entra si la meta deja tiempo para lo demás", () => {
    expect(buildPlan({ goalMinutes: 30, weak: [], examDue: true, mode: "youth" }).some((b) => b.module === "EXAM")).toBe(false);
    const p = buildPlan({ goalMinutes: 90, weak: [], examDue: true, mode: "youth" });
    expect(p[0]).toMatchObject({ module: "EXAM", minutes: 30 });
    expect(sum(p)).toBeLessThanOrEqual(90);
  });
  it("modo adulto sin cambios", () => {
    for (const goal of [30, 120, 480]) {
      const a = { goalMinutes: goal, weak: ["vocab" as const], examDue: true, topError: "GRAMMAR" };
      expect(buildPlan({ ...a, mode: "adult" })).toEqual(buildPlan(a));
    }
    expect(buildPlan(args).some((b) => b.module === "INTERVIEW")).toBe(true);
  });
});
