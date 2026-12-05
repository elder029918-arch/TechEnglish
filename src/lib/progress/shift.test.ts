import { describe, expect, it } from "vitest";
import { currentShift, formatMinutes } from "./shift";

describe("currentShift", () => {
  it("usa la hora local de la zona horaria", () => {
    // 14:00 UTC = 09:00 Bogotá
    expect(currentShift(new Date("2026-12-05T14:00:00Z"), "America/Bogota")).toBe("mañana");
    expect(currentShift(new Date("2026-12-05T20:00:00Z"), "America/Bogota")).toBe("tarde");
    expect(currentShift(new Date("2026-12-06T02:00:00Z"), "America/Bogota")).toBe("noche");
    expect(currentShift(new Date("2026-12-05T08:00:00Z"), "America/Bogota")).toBe("noche"); // 3 a. m.
  });
});

describe("formatMinutes", () => {
  it("formatea en horas y minutos", () => {
    expect(formatMinutes(0)).toBe("0 min");
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(120)).toBe("2 h");
    expect(formatMinutes(135)).toBe("2 h 15 min");
  });
});
