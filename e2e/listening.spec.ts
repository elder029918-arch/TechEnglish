import { expect, test } from "@playwright/test";
import { plainText, segments } from "../src/lib/listening/bank";
import { pickSession, sessionBank } from "../src/lib/listening/session";
import { signUp, startPlan, takePlacement } from "./helpers";

test("escucha: dictado y completar, regaño, subtítulos, velocidad y progreso guardado", async ({ page }, info) => {
  await signUp(page, `escucha-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page); // todo «No lo sé» → A1
  await startPlan(page);

  const [first, second, third] = pickSession("A1", new Map(), undefined, sessionBank("MIXED"));
  await page.goto("/escucha");
  await expect(page.getByRole("heading", { name: "Escucha" })).toBeVisible();
  await expect(page.getByText("0 frases dominadas")).toBeVisible();
  await expect(page.getByText("Frase 1 de 8")).toBeVisible();
  await page.getByRole("button", { name: "Escuchar" }).click();
  await page.getByRole("button", { name: "Velocidad 0.7×" }).click();

  // 1) Dictado mal: regaño, palabras faltantes como «____»; luego bien sin subtítulos
  const dictado = page.getByLabel("Escribe lo que escuchas");
  await dictado.fill("please your computer now");
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "¡Mal!" })).toBeVisible();
  await expect(page.getByTestId("diff-dictado")).toContainText("____");
  await dictado.fill(plainText(first.marked).toLowerCase().replace(/[.,?]/g, ""));
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText(first.es)).toBeVisible();
  await page.getByRole("button", { name: "Siguiente frase" }).click();

  // 2) Completar: hueco mal → regaño; subtítulos (cuenta como ayuda) → bien
  await page.getByRole("button", { name: "Completa la frase" }).click();
  await expect(page.getByText("Frase 2 de 8")).toBeVisible();
  await page.getByLabel("Hueco 1").fill("banana");
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "1 palabra mal" })).toBeVisible();
  await page.getByRole("button", { name: "Subtítulos" }).click();
  await expect(page.getByTestId("subtitulos")).toContainText(plainText(second.marked));
  await page.getByLabel("Hueco 1").fill(segments(second.marked).find((g) => g.blank)!.text);
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText(second.es)).toBeVisible();

  // 3) Se guardó: solo la primera cuenta como dominada; empieza por frases nuevas; se recuerdan modo y velocidad
  await page.reload();
  await expect(page.getByText("1 frase dominada")).toBeVisible();
  await expect(page.getByRole("button", { name: "Completa la frase" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Velocidad 0.7×" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Subtítulos" }).click();
  await expect(page.getByTestId("subtitulos")).toContainText(plainText(third.marked));
});
