import { expect, test, type Page } from "@playwright/test";
import { DECK } from "../src/lib/vocab/deck";
import { signUp, startPlan, takePlacement } from "./helpers";

async function currentTerm(page: Page): Promise<string> {
  const meaning = (await page.locator("article p.text-\\[28px\\]").innerText()).trim();
  const entry = DECK.find((d) => d.meaningEs === meaning);
  if (!entry) throw new Error(`Significado desconocido: ${meaning}`);
  return entry.term;
}

test("tarjetas: regaño al fallar, repetir hasta acertar, SM-2 y progreso", async ({ page }, info) => {
  await signUp(page, `vocab-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page);
  await startPlan(page);

  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Tarjetas" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Tarjetas" })).toBeVisible();
  await expect(page.getByText("15 pendientes")).toBeVisible();
  await expect(page.getByText("teclado")).toBeVisible(); // primera palabra A1 del mazo
  const input = page.getByLabel("La palabra en inglés");

  // 1) Falla: regaño fuerte y hay que escribirla bien para seguir
  await input.fill("mouse");
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "¡Mal!" })).toBeVisible();
  await input.fill(await currentTerm(page));
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText("volverá al final de este repaso")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();

  // 2) Acierta a la primera: elige la dificultad (SM-2 muestra el intervalo)
  await input.fill(await currentTerm(page));
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("button", { name: /Bien\s*1 día/ })).toBeVisible();
  await page.getByRole("button", { name: /Bien/ }).click();

  // 3) Error de ortografía: se acepta pero se marca
  const term = await currentTerm(page); // "mouse" tiene 5 letras
  await input.fill(term.slice(0, -1));
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText("ojo con la ortografía")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();

  // La fallada vuelve al final de la sesión: siguen 13 (15 − 3 + 1)
  await expect(page.getByText("13 pendientes")).toBeVisible();

  // Persistencia: al recargar ya no están vencidas las 3 repasadas
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByText("12 pendientes")).toBeVisible();

  await page.getByRole("link", { name: "Progreso" }).filter({ visible: true }).click();
  await expect(page.getByText("Vocabulario · 1")).toBeVisible();
});
