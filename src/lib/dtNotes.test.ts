import { describe, expect, it } from "vitest";
import { dtNote } from "./dtNotes";

describe("dtNote", () => {
  it("es igual para el mismo día y siempre devuelve texto", () => {
    expect(dtNote("2026-12-09")).toBe(dtNote("2026-12-09"));
    for (let d = 1; d <= 28; d++) expect(dtNote(`2026-12-${d}`).length).toBeGreaterThan(5);
  });
  it("cambia con la racha en peligro o la meta cumplida", () => {
    expect(dtNote("2026-12-09", { atRisk: true })).toMatch(/racha/);
    expect(dtNote("2026-12-09", { goalDone: true })).toMatch(/Meta cumplida/);
  });
});
