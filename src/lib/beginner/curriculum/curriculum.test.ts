import { describe, expect, it } from "vitest";
import { allLessons, FUNCTION_WORDS, lessonById, taughtWordsBefore, UNITS } from "./index";
import { englishWords } from "./words";
import type { Exercise, Lesson } from "./types";

/** Palabras en inglés que un ejercicio muestra u ordena (no cuenta el español ni las explicaciones). */
function englishTexts(ex: Exercise): string[] {
  switch (ex.type) {
    case "pick_picture":
      return [ex.prompt];
    case "pick_word":
      return ex.promptLang === "en" ? [ex.prompt] : ex.options;
    case "fill_blank":
      return [ex.sentence, ...ex.options];
    case "order_words":
      return [...ex.tiles, ...ex.answers];
    case "match_pairs":
      return ex.pairs.map((p) => p[0]);
    case "listen_type":
      return [ex.audio, ex.answer];
    case "speak":
      return [ex.text];
  }
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

describe("currículo del camino principiante", () => {
  const lessons = allLessons();

  it("los ids son únicos y siguen el formato uNN-lK / uNN-test", () => {
    const ids = new Set<string>();
    for (const u of UNITS) {
      const nn = String(u.number).padStart(2, "0");
      for (const l of u.lessons) {
        const expected = l.isTest ? `u${nn}-test` : `u${nn}-l${l.index}`;
        expect(l.id).toBe(expected);
        expect(l.unit).toBe(u.number);
        expect(ids.has(l.id), `id repetido ${l.id}`).toBe(false);
        ids.add(l.id);
        for (const ex of l.exercises) {
          expect(ex.id.startsWith(`${l.id}-`), ex.id).toBe(true);
          expect(ids.has(ex.id), `id repetido ${ex.id}`).toBe(false);
          ids.add(ex.id);
        }
      }
    }
  });

  it("cada unidad termina con su prueba (índice 8) y las lecciones van en orden", () => {
    for (const u of UNITS) {
      expect(u.lessons.length, `unidad ${u.number}`).toBeGreaterThanOrEqual(5);
      u.lessons.forEach((l, i) => {
        const last = i === u.lessons.length - 1;
        expect(l.isTest, l.id).toBe(last);
        expect(l.index, l.id).toBe(last ? 8 : i + 1);
      });
    }
  });

  it("tamaños: lecciones 8–10 ejercicios, repaso 10–12, prueba 12–15 (en las unidades ya ampliadas)", () => {
    for (const u of UNITS) {
      for (const l of u.lessons) {
        const speaks = l.exercises.filter((e) => e.type === "speak").length;
        const kinds = new Set(l.exercises.map((e) => e.type)).size;
        if (l.isTest) {
          expect(l.learn, l.id).toEqual([]);
          expect(l.exercises.length, l.id).toBeGreaterThanOrEqual(12);
          expect(l.exercises.length, l.id).toBeLessThanOrEqual(15);
          continue;
        }
        expect(l.learn.length, `${l.id}: tarjetas «Aprende»`).toBeGreaterThanOrEqual(1);
        expect(l.learn.length, `${l.id}: tarjetas «Aprende»`).toBeLessThanOrEqual(3);
        expect(speaks, `${l.id}: ejercicios speak`).toBeGreaterThanOrEqual(1);
        expect(speaks, `${l.id}: ejercicios speak`).toBeLessThanOrEqual(2);
        if (l.index === 7) {
          expect(l.exercises.length, l.id).toBeGreaterThanOrEqual(10);
          expect(l.exercises.length, l.id).toBeLessThanOrEqual(12);
          expect(l.learn.length, l.id).toBe(1);
          expect(l.learn[0].title, l.id).toBe("Recuerda");
          expect(l.learn[0].items.length, l.id).toBeGreaterThanOrEqual(4);
          expect(l.learn[0].items.length, l.id).toBeLessThanOrEqual(8);
        } else {
          expect(l.exercises.length, l.id).toBeGreaterThanOrEqual(8);
          expect(l.exercises.length, l.id).toBeLessThanOrEqual(10);
        }
        if (l.index >= 5) expect(kinds, `${l.id}: tipos de ejercicio`).toBeGreaterThanOrEqual(4);
        if (l.index === 5 || l.index === 6) {
          const n = l.learn.reduce((t, c) => t + c.items.length, 0);
          expect(n, `${l.id}: palabras nuevas`).toBeGreaterThanOrEqual(6);
          expect(n, `${l.id}: palabras nuevas`).toBeLessThanOrEqual(10);
        }
      }
    }
  });

  it("el repaso (l7) no enseña palabras nuevas", () => {
    const problems: string[] = [];
    for (const u of UNITS) {
      const review = u.lessons.find((l) => l.index === 7);
      if (!review) continue;
      const taught = taughtWordsBefore(`u${String(u.number).padStart(2, "0")}-l6`);
      for (const c of review.learn) for (const it of c.items) for (const w of englishWords(it.en)) if (!taught.has(w)) problems.push(`${review.id}: «${w}» (${it.en})`);
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });

  it("cada prueba usa al menos una palabra enseñada en l5 o l6 de su unidad", () => {
    for (const u of UNITS) {
      const nn = String(u.number).padStart(2, "0");
      const before = taughtWordsBefore(`u${nn}-l4`);
      const fresh = new Set<string>();
      for (const l of u.lessons.filter((x) => x.index === 5 || x.index === 6)) for (const c of l.learn) for (const it of c.items) for (const w of englishWords(it.en)) if (!before.has(w)) fresh.add(w);
      const test = u.lessons.find((l) => l.isTest) as Lesson;
      const used = new Set(test.exercises.flatMap(englishTexts).flatMap(englishWords));
      expect([...fresh].some((w) => used.has(w)), `${test.id}: no usa palabras de l5/l6`).toBe(true);
    }
  });

  it("las respuestas son válidas", () => {
    for (const l of lessons) {
      for (const ex of l.exercises) {
        const where = ex.id;
        if (ex.type === "pick_picture" || ex.type === "pick_word" || ex.type === "fill_blank") {
          expect(ex.answer, where).toBeGreaterThanOrEqual(0);
          expect(ex.answer, where).toBeLessThan(ex.options.length);
          expect(new Set(ex.options).size, `${where}: opciones repetidas`).toBe(ex.options.length);
        }
        if (ex.type === "fill_blank") expect(ex.sentence.includes("___"), `${where}: falta ___`).toBe(true);
        if (ex.type === "match_pairs") {
          expect(ex.pairs.length, where).toBe(4);
          expect(new Set(ex.pairs.map((p) => p[0])).size, `${where}: lado izquierdo repetido`).toBe(4);
          expect(new Set(ex.pairs.map((p) => p[1])).size, `${where}: lado derecho repetido`).toBe(4);
        }
        if (ex.type === "order_words") {
          const sorted = (words: string[]) => [...words].sort().join("|");
          const tiles = sorted(ex.tiles.map(norm));
          expect(ex.answers.length, where).toBeGreaterThan(0);
          for (const a of ex.answers) expect(sorted(norm(a).split(" ")), `${where}: «${a}» no se arma con las fichas`).toBe(tiles);
          expect(ex.tiles.length, where).toBeGreaterThanOrEqual(2);
          // Las fichas no vienen ya en orden.
          expect(ex.answers.map(norm).includes(ex.tiles.map(norm).join(" ")), `${where}: las fichas ya vienen ordenadas`).toBe(false);
        }
        if (ex.type === "listen_type") expect(norm(ex.audio), where).toBe(norm(ex.answer));
      }
    }
  });

  it("la respuesta correcta no está siempre en el mismo lugar", () => {
    const positions = new Set<number>();
    for (const l of lessons) for (const ex of l.exercises) if (ex.type === "pick_word" || ex.type === "fill_blank" || ex.type === "pick_picture") positions.add(ex.answer);
    expect(positions.size).toBeGreaterThanOrEqual(3);
  });

  it("listen_type solo desde la unidad 4", () => {
    for (const l of lessons) {
      if (l.unit < 4) expect(l.exercises.some((e) => e.type === "listen_type"), l.id).toBe(false);
    }
  });

  it("no se usan palabras sin enseñar", () => {
    const problems: string[] = [];
    for (const l of lessons) {
      const taught = taughtWordsBefore(l.id);
      for (const ex of l.exercises) {
        for (const text of englishTexts(ex)) {
          for (const w of englishWords(text)) if (!taught.has(w)) problems.push(`${l.id}: «${w}» no está enseñada (${ex.id}: «${text}»)`);
        }
      }
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });

  it("la prueba de la unidad solo usa lo de su unidad y las anteriores", () => {
    const problems: string[] = [];
    for (const u of UNITS) {
      const allowed = new Set<string>(FUNCTION_WORDS);
      for (const prev of UNITS.filter((x) => x.number <= u.number)) for (const l of prev.lessons) for (const c of l.learn) for (const it of c.items) for (const w of englishWords(it.en)) allowed.add(w);
      const test = u.lessons.find((l) => l.isTest) as Lesson;
      for (const ex of test.exercises) for (const t of englishTexts(ex)) for (const w of englishWords(t)) if (!allowed.has(w)) problems.push(`${test.id}: «${w}» (${ex.id})`);
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });

  it("cada ejercicio tiene explainEs no vacío", () => {
    for (const l of lessons) for (const ex of l.exercises) expect(ex.explainEs.trim().length, ex.id).toBeGreaterThan(8);
  });

  it("las tarjetas «Aprende» tienen de 1 a 8 palabras con emoji y significado", () => {
    for (const l of lessons) {
      for (const c of l.learn) {
        expect(c.items.length, `${l.id}: ${c.title}`).toBeGreaterThanOrEqual(1);
        expect(c.items.length, `${l.id}: ${c.title}`).toBeLessThanOrEqual(8);
        for (const it of c.items) {
          expect(it.en.trim() && it.es.trim() && it.emoji.trim(), `${l.id}: ${it.en}`).toBeTruthy();
        }
      }
    }
  });

  it("hay 10 unidades en orden, cada una con 8 clases (l1–l7 y la prueba): 80 en total", () => {
    expect(UNITS.map((u) => u.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const u of UNITS) expect(u.lessons.map((l) => l.id), `unidad ${u.number}`).toEqual([...[1, 2, 3, 4, 5, 6, 7].map((k) => `u${String(u.number).padStart(2, "0")}-l${k}`), `u${String(u.number).padStart(2, "0")}-test`]);
    expect(allLessons().length).toBe(80);
  });

  it("el camino enseña entre 520 y 650 palabras", () => {
    const items = new Set<string>();
    for (const l of lessons) for (const c of l.learn) for (const it of c.items) items.add(it.en.toLowerCase());
    expect(items.size).toBeGreaterThanOrEqual(520);
    expect(items.size).toBeLessThanOrEqual(650);
  });

  it("lessonById y allLessons concuerdan", () => {
    expect(lessonById("u01-l1")?.unit).toBe(1);
    expect(lessonById("nada")).toBeUndefined();
    expect(allLessons()[0].id).toBe("u01-l1");
    expect(allLessons().find((l) => l.isTest)?.id).toBe("u01-test");
  });

  it("los ids de lecciones y ejercicios ya publicados no cambian", () => {
    const type = (id: string) => lessonById(id.replace(/-e\d+$/, ""))?.exercises.find((e) => e.id === id)?.type;
    expect(type("u01-l1-e1")).toBe("pick_picture");
    expect(type("u01-l1-e4")).toBe("pick_word");
    expect(type("u05-l4-e3")).toBe("fill_blank");
    expect(type("u10-l4-e1")).toBe("pick_picture");
    expect(lessonById("u10-test")?.isTest).toBe(true);
  });
});
