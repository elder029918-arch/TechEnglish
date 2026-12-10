import { describe, expect, it } from "vitest";
import { advanceQueue, checkAnswer, PASS_PCT, playableExercises, starsFor, startQueue, testPct } from "./player";
import { lessonById } from "./curriculum";
import type { Exercise } from "./curriculum/types";

const order = (answers: string[]): Exercise => ({ id: "o", explainEs: "x", type: "order_words", tiles: ["a"], answers, translationEs: "x" });
const pic = (id: string): Exercise => ({ id, explainEs: "x", type: "pick_picture", prompt: "dog", options: ["🐶", "🐱", "🐟"], answer: 0 });

describe("checkAnswer", () => {
  it("order_words acepta variantes, sin mayúsculas ni punto final", () => {
    const ex = order(["She is my sister.", "She's my sister."]);
    expect(checkAnswer(ex, { kind: "text", value: "she's my sister" })).toBe(true);
    expect(checkAnswer(ex, { kind: "text", value: "  SHE IS my  sister! " })).toBe(true);
    expect(checkAnswer(ex, { kind: "text", value: "my sister she is" })).toBe(false);
  });
  it("listen_type ignora mayúsculas y espacios pero no acepta otra palabra", () => {
    const ex: Exercise = { id: "l", explainEs: "x", type: "listen_type", audio: "pencil", answer: "pencil" };
    expect(checkAnswer(ex, { kind: "text", value: "  Pencil " })).toBe(true);
    expect(checkAnswer(ex, { kind: "text", value: "pencils" })).toBe(false);
  });
  it("las opciones se comparan por índice", () => {
    expect(checkAnswer(pic("a"), { kind: "choice", index: 0 })).toBe(true);
    expect(checkAnswer(pic("a"), { kind: "choice", index: 2 })).toBe(false);
    expect(checkAnswer(pic("a"), { kind: "text", value: "dog" })).toBe(false);
  });
  it("match_pairs exige las cuatro parejas correctas", () => {
    const ex: Exercise = { id: "m", explainEs: "x", type: "match_pairs", pairs: [["a", "1"], ["b", "2"], ["c", "3"], ["d", "4"]] };
    expect(checkAnswer(ex, { kind: "pairs", matched: [["d", "4"], ["a", "1"], ["b", "2"], ["c", "3"]] })).toBe(true);
    expect(checkAnswer(ex, { kind: "pairs", matched: [["a", "2"], ["b", "1"], ["c", "3"], ["d", "4"]] })).toBe(false);
    expect(checkAnswer(ex, { kind: "pairs", matched: [["a", "1"]] })).toBe(false);
  });
  it("speak: lo dicho se califica con SUAVE y «saltar» cuenta como correcto", () => {
    const ex: Exercise = { id: "s", explainEs: "x", type: "speak", text: "I have a dog." };
    expect(checkAnswer(ex, { kind: "spoken", transcript: "i have a dog" })).toBe(true);
    expect(checkAnswer(ex, { kind: "spoken", transcript: "banana" })).toBe(false);
    expect(checkAnswer(ex, { kind: "skip" })).toBe(true);
  });
});

describe("playableExercises", () => {
  it("sin micrófono no hay ejercicios speak, y siempre queda algo que hacer", () => {
    for (const id of ["u01-l1", "u05-l4", "u03-test"]) {
      const lesson = lessonById(id)!;
      const list = playableExercises(lesson, false);
      expect(list.every((e) => e.type !== "speak")).toBe(true);
      expect(list.length).toBeGreaterThan(0);
      expect(playableExercises(lesson, true).length).toBe(lesson.exercises.length);
    }
  });
});

describe("cola de ejercicios", () => {
  const exs = [pic("a"), pic("b"), pic("c")];
  it("un error vuelve al final de la cola en lección pero no en prueba", () => {
    const s = startQueue(exs);
    expect(s.queue).toEqual(["a", "b", "c"]);
    expect(advanceQueue(s, "a", false, false).queue).toEqual(["b", "c", "a"]);
    expect(advanceQueue(s, "a", false, true).queue).toEqual(["b", "c"]);
    expect(advanceQueue(s, "a", true, false).queue).toEqual(["b", "c"]);
  });
  it("firstTry solo cuenta el primer intento", () => {
    let s = startQueue(exs);
    s = advanceQueue(s, "a", false, false);
    s = advanceQueue(s, "b", true, false);
    s = advanceQueue(s, "c", true, false);
    s = advanceQueue(s, "a", true, false);
    expect(s.firstTry).toEqual({ a: false, b: true, c: true });
    expect(s.mistakes).toBe(1);
    expect(s.attempts).toEqual({ a: 2, b: 1, c: 1 });
    expect(s.queue).toEqual([]);
  });
  it("estrellas", () => {
    expect([0, 1, 2, 3, 4, 9].map(starsFor)).toEqual([3, 3, 2, 2, 1, 1]);
  });
  it("la prueba aprueba con 70 %", () => {
    const mk = (right: number) => {
      const list = Array.from({ length: 10 }, (_, i) => pic(`e${i}`));
      let s = startQueue(list);
      list.forEach((e, i) => (s = advanceQueue(s, e.id, i < right, true)));
      return s;
    };
    expect(testPct(mk(7))).toBe(70);
    expect(testPct(mk(7)) >= PASS_PCT).toBe(true);
    expect(testPct(mk(6)) >= PASS_PCT).toBe(false);
  });
});

describe("saltar un ejercicio", () => {
  it("lo quita de la cola sin sumar errores", async () => {
    const { skipExercise } = await import("./player");
    const s = skipExercise(startQueue([pic("a"), pic("b")]), "a");
    expect(s.queue).toEqual(["b"]);
    expect(s.mistakes).toBe(0);
    expect(s.firstTry).toEqual({});
  });
});
