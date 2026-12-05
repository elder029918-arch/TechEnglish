import { describe, expect, it } from "vitest";
import { computeStreak, localDayKey } from "./streak";

describe("localDayKey", () => {
  it("usa la zona horaria indicada, no UTC", () => {
    // 2026-12-05 03:00 UTC = 2026-12-04 22:00 en Bogotá (UTC-5)
    const d = new Date("2026-12-05T03:00:00Z");
    expect(localDayKey(d, "America/Bogota")).toBe("2026-12-04");
    expect(localDayKey(d, "UTC")).toBe("2026-12-05");
  });
});

describe("computeStreak", () => {
  it("es 0 sin días de estudio", () => {
    expect(computeStreak([], "2026-12-05")).toBe(0);
  });
  it("cuenta días consecutivos hasta hoy", () => {
    expect(computeStreak(["2026-12-03", "2026-12-04", "2026-12-05"], "2026-12-05")).toBe(3);
  });
  it("se mantiene si el último día fue ayer", () => {
    expect(computeStreak(["2026-12-02", "2026-12-03", "2026-12-04"], "2026-12-05")).toBe(3);
  });
  it("es 0 si el último día fue antes de ayer", () => {
    expect(computeStreak(["2026-12-02", "2026-12-03"], "2026-12-05")).toBe(0);
  });
  it("un hueco rompe la racha", () => {
    expect(computeStreak(["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05"], "2026-12-05")).toBe(2);
  });
  it("los duplicados y el desorden no cuentan doble", () => {
    expect(computeStreak(["2026-12-05", "2026-12-04", "2026-12-05", "2026-12-04"], "2026-12-05")).toBe(2);
  });
  it("cruza fin de mes y de año", () => {
    expect(computeStreak(["2026-12-31", "2027-01-01"], "2027-01-01")).toBe(2);
    expect(computeStreak(["2026-02-28", "2026-03-01"], "2026-03-01")).toBe(2);
  });
});
