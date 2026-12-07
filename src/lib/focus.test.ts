import { describe, expect, it } from "vitest";
import { focusOrder, inFocus, topicFor } from "./focus";

describe("enfoque", () => {
  const items = [{ id: 1 }, { id: 2 }, { id: 3, topic: "general" as const }, { id: 4, topic: "general" as const }];
  it("filtra e intercala", () => {
    expect(focusOrder(items, "IT").map((x) => x.id)).toEqual([1, 2]);
    expect(focusOrder(items, "GENERAL").map((x) => x.id)).toEqual([3, 4]);
    expect(focusOrder(items, "MIXED").map((x) => x.id)).toEqual([1, 3, 2, 4]);
  });
  it("inFocus y topicFor", () => {
    expect(inFocus(undefined, "IT")).toBe(true);
    expect(inFocus("general", "IT")).toBe(false);
    expect(inFocus("it", "MIXED")).toBe(true);
    expect([0, 1].map((n) => topicFor("MIXED", n))).toEqual(["general", "it"]);
  });
});
