import { describe, expect, it } from "vitest";
import { safeNext } from "./safeNext";

describe("safeNext", () => {
  it("acepta rutas internas", () => expect(safeNext("/vocabulario?x=1")).toBe("/vocabulario?x=1"));
  it("rechaza URLs externas y protocolo relativo", () => {
    expect(safeNext("https://malo.com")).toBe("/");
    expect(safeNext("//malo.com")).toBe("/");
    expect(safeNext("/\\malo.com")).toBe("/");
    expect(safeNext(null)).toBe("/");
  });
});
