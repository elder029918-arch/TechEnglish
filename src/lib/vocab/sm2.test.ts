import { describe, expect, it } from "vitest";
import { formatInterval, MIN_EASINESS, nextEasiness, review, type Sm2State } from "./sm2";

const fresh: Sm2State = { easiness: 2.5, interval: 0, repetitions: 0, lapses: 0 };
const now = new Date("2026-12-07T12:00:00Z");

describe("SM-2", () => {
  it("intervalos 1, 6 y luego intervalo × facilidad", () => {
    const r1 = review(fresh, 4, now);
    expect(r1).toMatchObject({ repetitions: 1, interval: 1, easiness: 2.5 });
    const r2 = review(r1, 4, now);
    expect(r2).toMatchObject({ repetitions: 2, interval: 6 });
    const r3 = review(r2, 4, now);
    expect(r3).toMatchObject({ repetitions: 3, interval: 15 }); // round(6 × 2.5)
    expect(r3.dueAt.toISOString()).toBe("2026-12-22T12:00:00.000Z");
  });

  it("un fallo (q < 3) reinicia repeticiones, intervalo 1 y suma un lapso", () => {
    const learned: Sm2State = { easiness: 2.5, interval: 15, repetitions: 3, lapses: 0 };
    const r = review(learned, 1, now);
    expect(r).toMatchObject({ repetitions: 0, interval: 1, lapses: 1 });
    expect(r.easiness).toBeCloseTo(1.96);
  });

  it("la facilidad cambia según la calidad y nunca baja de 1.3", () => {
    expect(nextEasiness(2.5, 5)).toBe(2.6);
    expect(nextEasiness(2.5, 4)).toBe(2.5);
    expect(nextEasiness(2.5, 3)).toBe(2.36);
    expect(nextEasiness(1.3, 0)).toBe(MIN_EASINESS);
  });

  it("calidades fuera de rango se acotan a 0–5", () => {
    expect(review(fresh, 9, now).easiness).toBe(2.6);
    expect(review(fresh, -2, now).lapses).toBe(1);
    expect(review(fresh, Number.NaN, now).lapses).toBe(1);
  });

  it("formatea intervalos en español", () => {
    expect(formatInterval(0)).toBe("hoy");
    expect(formatInterval(1)).toBe("1 día");
    expect(formatInterval(6)).toBe("6 días");
    expect(formatInterval(45)).toBe("2 meses");
    expect(formatInterval(400)).toBe("1.1 años");
  });
});
