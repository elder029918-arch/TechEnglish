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

  it("cada unidad tiene de 4 a 7 lecciones y 1 prueba al final (índice 8)", () => {
    for (const u of UNITS) {
      expect(u.lessons.length, `unidad ${u.number}`).toBeGreaterThanOrEqual(5);
      expect(u.lessons.length, `unidad ${u.number}`).toBeLessThanOrEqual(8);
      u.lessons.forEach((l, i) => {
        if (i < u.lessons.length - 1) {
          expect(l.isTest).toBe(false);
          expect(l.index).toBe(i + 1);
          expect(l.exercises.length, l.id).toBeGreaterThanOrEqual(8);
          expect(l.exercises.length, l.id).toBeLessThanOrEqual(10);
          expect(l.learn.length, `${l.id}: tarjetas «Aprende»`).toBeGreaterThanOrEqual(1);
          expect(l.learn.length, `${l.id}: tarjetas «Aprende»`).toBeLessThanOrEqual(3);
          const speaks = l.exercises.filter((e) => e.type === "speak").length;
          expect(speaks, `${l.id}: ejercicios speak`).toBeGreaterThanOrEqual(1);
          expect(speaks, `${l.id}: ejercicios speak`).toBeLessThanOrEqual(2);
        } else {
          expect(l.isTest).toBe(true);
          expect(l.index).toBe(8);
          expect(l.learn).toEqual([]);
          expect(l.exercises.length, l.id).toBeGreaterThanOrEqual(10);
          expect(l.exercises.length, l.id).toBeLessThanOrEqual(15);
        }
      });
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

  it("hay 10 unidades en orden, de 4 lecciones y una prueba", () => {
    expect(UNITS.map((u) => u.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(allLessons().length).toBe(50);
  });

  it("el camino enseña entre 350 y 450 palabras", () => {
    const items = new Set<string>();
    for (const l of lessons) for (const c of l.learn) for (const it of c.items) items.add(it.en.toLowerCase());
    expect(items.size).toBeGreaterThanOrEqual(350);
    expect(items.size).toBeLessThanOrEqual(450);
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
