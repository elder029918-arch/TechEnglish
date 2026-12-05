import { describe, expect, it } from "vitest";
import { minutesByDay, sumMinutesSince } from "./minutes";

const sessions = [
  { startedAt: new Date("2026-12-05T03:00:00Z"), minutes: 30 }, // 4 dic en Bogotá
  { startedAt: new Date("2026-12-05T14:00:00Z"), minutes: 45 }, // 5 dic
  { startedAt: new Date("2026-12-05T20:00:00Z"), minutes: 15 }, // 5 dic
];

describe("minutesByDay", () => {
  it("agrupa minutos por día local", () => {
    expect(minutesByDay(sessions, "America/Bogota")).toEqual({ "2026-12-04": 30, "2026-12-05": 60 });
  });
  it("ignora minutos negativos o no numéricos", () => {
    expect(minutesByDay([{ startedAt: new Date("2026-12-05T14:00:00Z"), minutes: -5 }], "UTC")).toEqual({});
  });
});

describe("sumMinutesSince", () => {
  it("suma minutos desde un día (inclusive)", () => {
    expect(sumMinutesSince({ "2026-12-01": 10, "2026-12-04": 30, "2026-12-05": 60 }, "2026-12-04")).toBe(90);
  });
});
