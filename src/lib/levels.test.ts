import { describe, expect, it } from "vitest";
import { goalFor, levelAt, levelPercent } from "./levels";

describe("levels", () => {
  it("la meta es B2, o C1 si ya estás en B2 o más", () => {
    expect(goalFor("A1")).toBe("B2");
    expect(goalFor("B1")).toBe("B2");
    expect(goalFor("B2")).toBe("C1");
    expect(goalFor("C1")).toBe("C1");
  });
  it("porcentaje del camino y límites del índice", () => {
    expect(levelPercent("A1")).toBe(0);
    expect(levelPercent("B1")).toBe(50);
    expect(levelPercent("C1")).toBe(100);
    expect(levelAt(-3)).toBe("A1");
    expect(levelAt(2.4)).toBe("B1");
    expect(levelAt(9)).toBe("C1");
  });
});
