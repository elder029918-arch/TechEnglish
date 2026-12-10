import { expect, test, type Locator, type Page } from "@playwright/test";
import { lessonById } from "../src/lib/beginner/curriculum";
import type { Exercise } from "../src/lib/beginner/curriculum/types";
import { signUp } from "./helpers";

const mail = (tag: string, project: string) => `${tag}-${project}-${Date.now()}@example.com`;

/** Resuelve el ejercicio que se ve en pantalla. Con `fail`, se equivoca a propósito (solo en ejercicios de opciones). */
/** Devuelve false si el ejercicio se saltó (no hay nada que comprobar). */
async function solve(page: Page, ex: Locator, exercises: Exercise[], failIds: Set<string>, seenFail: Set<string>): Promise<boolean> {
  const radios = ex.locator('input[type="radio"]');
  if ((await radios.count()) > 0) {
    const id = (await radios.first().getAttribute("name"))!;
    const e = exercises.find((x) => x.id === id);
    if (!e || (e.type !== "pick_picture" && e.type !== "pick_word" && e.type !== "fill_blank")) throw new Error(`Ejercicio desconocido: ${id}`);
    const wrong = failIds.has(id) && !seenFail.has(id);
    if (wrong) seenFail.add(id);
    const index = wrong ? (e.answer === 0 ? 1 : 0) : e.answer;
    await ex.locator("label").filter({ has: page.locator(`input[name="${id}"][value="${index}"]`) }).click();
    return true;
  }
  if ((await ex.getByRole("button", { name: "Ahora no puedo hablar" }).count()) > 0) {
    await ex.getByRole("button", { name: "Ahora no puedo hablar" }).click();
    return false;
  }
  if ((await ex.getByText("Ordena las palabras.").count()) > 0) {
    const title = (await ex.locator("p.display-title").innerText()).trim();
    const e = exercises.find((x) => x.type === "order_words" && x.translationEs === title);
    if (!e || e.type !== "order_words") throw new Error(`order_words desconocido: ${title}`);
    // Las fichas no llevan puntuación y la primera va en minúscula (salvo nombres propios).
    for (const w of e.answers[0].replace(/[.,!?]/g, "").split(" ")) {
      await ex.getByRole("list", { name: "Palabras para elegir" }).getByRole("button", { name: new RegExp(`^${w}$`, "i") }).and(page.locator(":enabled")).first().click();
    }
    return true;
  }
  if ((await ex.getByText("Une las parejas.").count()) > 0) {
    const e = exercises.find((x) => x.type === "match_pairs");
    if (!e || e.type !== "match_pairs") throw new Error("match_pairs desconocido");
    for (const [en, es] of e.pairs) {
      await ex.getByRole("list", { name: "En inglés" }).getByRole("button", { name: en, exact: true }).click();
      await ex.getByRole("list", { name: "Significados" }).getByRole("button", { name: es, exact: true }).click();
    }
    return true;
  }
  throw new Error("Ejercicio no reconocido");
}

test("joven desde cero: bienvenida → camino → termina la lección 1 → estrellas y se abre la lección 2", async ({ page }, info) => {
  await signUp(page, mail("cero12", info.project.name), { age: 12, knowledge: "Desde cero" });
  await expect(page.getByRole("heading", { name: "Camino principiante" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Antes de empezar, midamos tu nivel" })).toHaveCount(0);

  const lesson = lessonById("u01-l1")!;
  await page.getByRole("link", { name: /Lección 1/ }).filter({ visible: true }).click();
  // Aprende: tarjetas hasta «Empezar los ejercicios»
  for (let i = 0; i < 20; i++) {
    const start = page.getByRole("button", { name: "Empezar los ejercicios" });
    if (await start.isVisible()) {
      await start.click();
      break;
    }
    await page.getByRole("button", { name: "Siguiente tarjeta" }).click();
  }
  // Se equivoca a propósito en dos ejercicios distintos: vuelven al final.
  const failIds = new Set(["u01-l1-e1", "u01-l1-e4"]);
  const seenFail = new Set<string>();
  const result = page.getByTestId("resultado-leccion");
  await expect(page.getByTestId("ejercicio").filter({ visible: true })).toBeVisible();
  for (let step = 0; step < 40; step++) {
    const ex = page.getByTestId("ejercicio").filter({ visible: true });
    if ((await ex.count()) === 0) break; // terminó: se guarda y sale el resultado
    await expect(ex).toBeVisible();
    const before = await ex.innerText();
    if (!(await solve(page, ex, lesson.exercises, failIds, seenFail))) continue;
    const check = page.getByRole("button", { name: "Comprobar" }).filter({ visible: true });
    if ((await check.count()) > 0) {
      await check.click();
      await page.getByRole("button", { name: "Continuar" }).filter({ visible: true }).click();
      // Espera a que cambie la pantalla (otro ejercicio o el resultado) antes de seguir.
      await expect.poll(async () => (await ex.count()) === 0 || (await ex.innerText()) !== before).toBe(true);
    }
  }
  expect(seenFail.size).toBe(2);
  await expect(result).toBeVisible();
  await expect(page.getByTestId("estrellas")).toContainText("2 de 3 estrellas");

  await page.goto("/principiante");
  const next = page.locator('a[aria-current="step"]').filter({ visible: true });
  await expect(next).toContainText("Lección 2");
});

test("lección bloqueada por URL vuelve al camino", async ({ page }, info) => {
  await signUp(page, mail("bloq", info.project.name), { age: 12, knowledge: "Desde cero" });
  await expect(page.getByRole("heading", { name: "Camino principiante" })).toBeVisible();
  await page.goto("/principiante/u03-l1");
  await expect(page).toHaveURL(/\/principiante$/);
  await expect(page.getByRole("heading", { name: "Camino principiante" })).toBeVisible();
});

test("intermedio va a la evaluación", async ({ page }, info) => {
  await signUp(page, mail("inter", info.project.name), { age: 14, knowledge: "Intermedio" });
  await expect(page.getByRole("heading", { name: "Antes de empezar, midamos tu nivel" })).toBeVisible();
});

test("un joven en el camino ve Principiante primero en Practicar", async ({ page }, info) => {
  await signUp(page, mail("prac", info.project.name), { age: 12, knowledge: "Desde cero" });
  await expect(page.getByRole("heading", { name: "Camino principiante" })).toBeVisible();
  await page.goto("/practicar");
  const first = page.locator("main ul li").first();
  await expect(first).toContainText("Principiante: inglés desde cero");
  await expect(first).toContainText("de 50 lecciones");
});

test("camino: Hoy, Plan, Perfil (edad) y Conversaciones de joven cargan", async ({ page }, info) => {
  await signUp(page, mail("integra", info.project.name), { age: 12, knowledge: "Desde cero" });
  await expect(page.getByRole("heading", { name: "Camino principiante" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Camino principiante").first()).toBeVisible();
  await page.goto("/plan");
  await expect(page.getByText("Camino principiante").first()).toBeVisible();
  await page.goto("/perfil");
  await expect(page.getByLabel("Edad")).toHaveValue("12");
  await page.getByLabel("Edad").fill("13");
  await page.getByRole("button", { name: "Guardar ajustes" }).click();
  await expect(page.getByText("Ajustes guardados.")).toBeVisible();
  await page.goto("/conversacion");
  await expect(page.getByText("Compañero nuevo en la escuela")).toBeVisible();
});
