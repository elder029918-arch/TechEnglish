import { expect, test } from "@playwright/test";
import { signUp, startPlan, takePlacement } from "./helpers";

test("evaluación inicial: fija el nivel según respuestas y escritura", async ({ page }, info) => {
  await signUp(page, `nivel-${info.project.name}-${Date.now()}@example.com`);
  // Domina A1–B1 y escribe ~25 palabras (el coach falso la califica B1) → B1
  await takePlacement(
    page,
    ["A1", "A2", "B1"],
    "Hi, I'm sorry to hear that. Is the charger connected? Please hold the power button for ten seconds and tell me if you see any light on the laptop.",
  );
  await expect(page.getByTestId("nivel-resultado")).toHaveText("B1");
  await expect(page.getByText("Intermedio", { exact: true })).toBeVisible();
  await expect(page.getByText("Preguntas: 16 de 26 correctas")).toBeVisible();
  await expect(page.getByText("Escritura: B1")).toBeVisible();
  await startPlan(page);
  await expect(page.getByText("Meta: B2")).toBeVisible();

  // Se puede repetir desde Perfil
  await page.getByRole("link", { name: "Perfil" }).filter({ visible: true }).click();
  await expect(page.getByText("Nivel B1 · meta B2")).toBeVisible();
  await expect(page.getByRole("link", { name: "Repetir la evaluación de nivel" })).toBeVisible();
});
