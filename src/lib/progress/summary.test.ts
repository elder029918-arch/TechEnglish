import { describe, expect, it } from "vitest";
import { summarizeStudy } from "./summary";

describe("summarizeStudy", () => {
  const now = new Date("2026-12-05T15:00:00Z"); // sábado 5 dic, Bogotá
  it("calcula minutos de hoy, de los últimos 7 días, racha y avance de meta", () => {
    const s = summarizeStudy(
      [
        { startedAt: new Date("2026-12-05T13:00:00Z"), minutes: 120 },
        { startedAt: new Date("2026-12-04T13:00:00Z"), minutes: 240 },
        { startedAt: new Date("2026-11-20T13:00:00Z"), minutes: 60 },
      ],
      { timeZone: "America/Bogota", dailyGoalMinutes: 480, now },
    );
    expect(s.todayMinutes).toBe(120);
    expect(s.weekMinutes).toBe(360);
    expect(s.streak).toBe(2);
    expect(s.goalPercent).toBe(25);
    expect(s.last7Days).toHaveLength(7);
    expect(s.last7Days.at(-1)).toEqual({ day: "2026-12-05", minutes: 120 });
  });
  it("sin sesiones todo es cero y el porcentaje no supera 100", () => {
    const empty = summarizeStudy([], { timeZone: "UTC", dailyGoalMinutes: 60, now });
    expect(empty).toMatchObject({ todayMinutes: 0, weekMinutes: 0, streak: 0, goalPercent: 0 });
    const over = summarizeStudy([{ startedAt: now, minutes: 600 }], { timeZone: "UTC", dailyGoalMinutes: 60, now });
    expect(over.goalPercent).toBe(100);
  });
});
