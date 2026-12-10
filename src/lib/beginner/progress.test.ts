import { describe, expect, it } from "vitest";
import { exampleFor, isUnlocked, mergeProgress, nextLessonId, summarize, totalStars, unitUnlockedBy, type Done } from "./progress";
import { allLessons, lessonById } from "./curriculum";

const d = (...ids: string[]): Done => Object.fromEntries(ids.map((id) => [id, { stars: 3, bestPct: 100 }]));
/** Todas las lecciones (sin la prueba) de una unidad. */
const lessonsOf = (unit: number) => allLessons().filter((l) => l.unit === unit && !l.isTest).map((l) => l.id);
const unit1 = lessonsOf(1);

describe("desbloqueo", () => {
  it("desde la unidad 1 solo está abierta u01-l1", () => {
    expect(isUnlocked("u01-l1", {}, null)).toBe(true);
    expect(isUnlocked("u01-l2", {}, null)).toBe(false);
    expect(isUnlocked("u01-test", {}, null)).toBe(false);
    expect(isUnlocked("u02-l1", {}, null)).toBe(false);
    expect(isUnlocked("u01-l1", {}, 1)).toBe(true);
    expect(isUnlocked("u01-l2", d("u01-l1"), 1)).toBe(true);
    expect(isUnlocked("u01-l3", d("u01-l1"), 1)).toBe(false);
  });
  it("la prueba se abre con todas las lecciones de la unidad", () => {
    expect(unit1).toContain("u01-l7");
    expect(isUnlocked("u01-test", d("u01-l1", "u01-l2", "u01-l3", "u01-l4"), null)).toBe(false);
    expect(isUnlocked("u01-test", d(...unit1.slice(0, -1)), null)).toBe(false);
    expect(isUnlocked("u01-test", d(...unit1), null)).toBe(true);
  });
  it("las lecciones 5–7 se abren en orden", () => {
    expect(isUnlocked("u01-l5", d("u01-l1", "u01-l2", "u01-l3"), null)).toBe(false);
    expect(isUnlocked("u01-l5", d("u01-l1", "u01-l2", "u01-l3", "u01-l4"), null)).toBe(true);
    expect(isUnlocked("u01-l7", d("u01-l1", "u01-l2", "u01-l3", "u01-l4", "u01-l5"), null)).toBe(false);
    expect(isUnlocked("u01-l7", d(...unit1.slice(0, 6)), null)).toBe(true);
  });
  it("quien ya había terminado la unidad 1 (l1–l4 y prueba): la unidad 2 sigue abierta y l5–l7 están abiertas", () => {
    const old = d("u01-l1", "u01-l2", "u01-l3", "u01-l4", "u01-test");
    expect(isUnlocked("u02-l1", old, 1)).toBe(true);
    for (const id of ["u01-l5", "u01-l6", "u01-l7"]) expect(isUnlocked(id, old, 1), id).toBe(true);
    expect(nextLessonId(old, 1)).toBe("u01-l5");
  });
  it("la unidad 2 se abre al aprobar la prueba con 70", () => {
    expect(isUnlocked("u02-l1", { ...d(...unit1), "u01-test": { stars: 1, bestPct: 69 } }, null)).toBe(false);
    expect(isUnlocked("u02-l1", { ...d(...unit1), "u01-test": { stars: 2, bestPct: 70 } }, null)).toBe(true);
  });
  it("empezar en la unidad 4 abre las unidades 1–3 y u04-l1", () => {
    for (const id of ["u01-l1", "u01-l4", "u01-test", "u02-l3", "u03-test", "u04-l1"]) expect(isUnlocked(id, {}, 4), id).toBe(true);
    expect(isUnlocked("u04-l2", {}, 4)).toBe(false);
    expect(isUnlocked("u05-l1", {}, 4)).toBe(false);
  });
  it("una lección que no existe está cerrada", () => {
    expect(isUnlocked("u99-l1", {}, null)).toBe(false);
  });
});

describe("siguiente lección", () => {
  it("es la primera abierta y no hecha, desde la unidad de inicio", () => {
    expect(nextLessonId({}, null)).toBe("u01-l1");
    expect(nextLessonId(d("u01-l1"), 1)).toBe("u01-l2");
    expect(nextLessonId({}, 4)).toBe("u04-l1");
  });
  it("una prueba sin aprobar sigue siendo la siguiente", () => {
    expect(nextLessonId({ ...d(...unit1), "u01-test": { stars: 1, bestPct: 50 } }, null)).toBe("u01-test");
    expect(nextLessonId({ ...d(...unit1), "u01-test": { stars: 2, bestPct: 80 } }, null)).toBe("u02-l1");
  });
  it("al aprobar la última prueba no queda nada", () => {
    const all = Object.fromEntries(allLessons().map((l) => [l.id, { stars: 3, bestPct: 100 }]));
    expect(nextLessonId(all, null)).toBeNull();
  });
});

describe("mergeProgress", () => {
  it("repetir no baja estrellas ni porcentaje", () => {
    expect(mergeProgress({ stars: 3, bestPct: 90 }, { stars: 1, pct: 40 })).toEqual({ stars: 3, bestPct: 90 });
    expect(mergeProgress({ stars: 1, bestPct: 40 }, { stars: 2, pct: 60 })).toEqual({ stars: 2, bestPct: 60 });
    expect(mergeProgress(undefined, { stars: 2, pct: 80 })).toEqual({ stars: 2, bestPct: 80 });
  });
  it("totalStars suma las mejores estrellas", () => {
    expect(totalStars({ a: { stars: 3, bestPct: 1 }, b: { stars: 2, bestPct: 1 } })).toBe(5);
  });
  it("una unidad se desbloquea solo la primera vez que se aprueba su prueba", () => {
    expect(unitUnlockedBy("u03-test", undefined, 80)).toBe(4);
    expect(unitUnlockedBy("u03-test", { stars: 1, bestPct: 50 }, 80)).toBe(4);
    expect(unitUnlockedBy("u03-test", { stars: 3, bestPct: 90 }, 100)).toBeNull();
    expect(unitUnlockedBy("u03-test", undefined, 60)).toBeNull();
    expect(unitUnlockedBy("u03-l2", undefined, 100)).toBeNull();
    expect(unitUnlockedBy("u10-test", undefined, 100)).toBeNull();
  });
});

describe("summarize (el servidor recalcula)", () => {
  const lesson = lessonById("u01-l1")!;
  const playable = lesson.exercises.filter((e) => e.type !== "speak");
  const firstTries = playable.map((e) => ({ exerciseId: e.id, correct: true, attemptNo: 1 }));

  it("sin errores: 3 estrellas y 100 %", () => {
    expect(summarize(lesson, firstTries)).toMatchObject({ ok: true, stars: 3, pct: 100, passed: null, mistakes: 0 });
  });
  it("cada fallo cuenta como error aunque luego se acierte", () => {
    const a = playable[0].id;
    const b = playable[1].id;
    const results = [{ exerciseId: a, correct: false, attemptNo: 1 }, { exerciseId: b, correct: false, attemptNo: 1 }, ...firstTries.slice(2), { exerciseId: a, correct: true, attemptNo: 2 }, { exerciseId: b, correct: true, attemptNo: 2 }];
    expect(summarize(lesson, results)).toMatchObject({ ok: true, stars: 2, mistakes: 2 });
  });
  it("rechaza ejercicios ajenos o faltantes", () => {
    expect(summarize(lesson, [...firstTries, { exerciseId: "u02-l1-e1", correct: true, attemptNo: 1 }]).ok).toBe(false);
    expect(summarize(lesson, firstTries.slice(1)).ok).toBe(false);
    expect(summarize(lesson, []).ok).toBe(false);
  });
  it("una lección exige acertar todo al final; una prueba no", () => {
    const failedLast = firstTries.map((r, i) => (i === 0 ? { ...r, correct: false } : r));
    expect(summarize(lesson, failedLast).ok).toBe(false);
    const test = lessonById("u01-test")!;
    const results = test.exercises.filter((e) => e.type !== "speak").map((e, i) => ({ exerciseId: e.id, correct: i < 6, attemptNo: 1 }));
    const s = summarize(test, results);
    expect(s).toMatchObject({ ok: true, passed: false });
    const n = results.length;
    const allRight = summarize(test, results.map((r) => ({ ...r, correct: true })));
    expect(allRight).toMatchObject({ ok: true, passed: true, pct: 100 });
    const seven = summarize(test, results.map((r, i) => ({ ...r, correct: i < Math.ceil(n * 0.7) })));
    expect(seven).toMatchObject({ ok: true, passed: true });
  });
  it("los speak son opcionales (sin micrófono)", () => {
    expect(playable.length).toBeLessThan(lesson.exercises.length);
    expect(summarize(lesson, firstTries).ok).toBe(true);
  });
});

describe("ejemplo para la tarjeta", () => {
  it("usa una frase de la lección que contenga el término, o el propio término", () => {
    const l = lessonById("u01-l2")!;
    expect(exampleFor(l, "My name is")).toBe("My name is Leo.");
    expect(exampleFor(l, "Welcome")).toBe("Welcome");
  });
});
