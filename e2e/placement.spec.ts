import { expect, test } from "@playwright/test";
import { signUp, startPlan, takePlacement } from "./helpers";

test("evaluación inicial: fija el nivel según respuestas y escritura", async ({ page }, info) => {
  await signUp(page, `nivel-${info.project.name}-${Date.now()}@example.com`);
  // Domina A1–B1 y escribe ~25 palabras (el coach falso la califica B1) → B1
  await takePlacement(
    page,
    ["A1", "A2", "B1"],
    "Hi Sam! I'm Elder and I live in Bogota. I work as a systems engineer at a bank. In my free time I like playing football and watching movies.",
    ["My name is Elder and I am from Colombia. I work with computers in a big company in Bogota.", "Last weekend I visited my parents and we cooked together, then we watched a movie at home."],
  );
  await expect(page.getByRole("heading", { name: /Expresión oral: / })).toBeVisible();
  await expect(page.getByTestId("nivel-resultado")).toHaveText("B1");
  await expect(page.getByText("Intermedio", { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.getByText("Preguntas: 19 de 29 correctas")).toBeVisible();
  await expect(page.getByText("Escritura: B1")).toBeVisible();
  await startPlan(page);
  await expect(page.getByText("Meta: B2")).toBeVisible();

  // Se puede repetir desde Perfil
  await page.getByRole("link", { name: "Perfil" }).filter({ visible: true }).click();
  await expect(page.getByText("Nivel B1 · meta B2")).toBeVisible();
  await expect(page.getByRole("link", { name: "Repetir la evaluación de nivel" })).toBeVisible();
});

test("evaluación inicial: si no sabe ni lo básico queda como principiante y con modo fácil", async ({ page }, info) => {
  await signUp(page, `cero-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page, []);
  await expect(page.getByTestId("nivel-resultado")).toHaveText("🌱");
  await expect(page.getByText("Principiante (antes de A1)")).toBeVisible();
  await startPlan(page);
  await page.getByRole("link", { name: "Perfil" }).filter({ visible: true }).click();
  await expect(page.getByText("Nivel A1 · meta B2")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Modo fácil/ })).toBeChecked();
});
