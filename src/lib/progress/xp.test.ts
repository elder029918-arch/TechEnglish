import { describe, expect, it } from "vitest";
import { dailyXpGoal, xpForAttempt, xpForReview } from "./xp";

describe("XP", () => {
  it("premia acertar a la primera", () => {
    expect(xpForAttempt({ module: "LISTENING", correct: true, attemptNo: 1, score: null })).toBe(10);
    expect(xpForAttempt({ module: "LISTENING", correct: true, attemptNo: 3, score: null })).toBe(5);
    expect(xpForAttempt({ module: "WRITING", correct: false, attemptNo: 1, score: null })).toBe(0);
    expect(xpForAttempt({ module: "CHALLENGE", correct: true, attemptNo: 1, score: 140 })).toBe(28);
    expect(xpForAttempt({ module: "CHALLENGE", correct: true, attemptNo: 1, score: 900 })).toBe(60);
  });
  it("tarjetas y meta diaria", () => {
    expect([5, 4, 3, 1].map(xpForReview)).toEqual([10, 10, 5, 0]);
    expect(dailyXpGoal(480)).toBe(240);
    expect(dailyXpGoal(30)).toBe(50);
    expect(dailyXpGoal(2000)).toBe(300);
  });
});
