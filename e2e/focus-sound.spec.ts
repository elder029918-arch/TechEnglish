import { expect, test, type Page } from "@playwright/test";
import { signUp, startPlan, takePlacement } from "./helpers";

// Next guarda la pantalla anterior montada pero oculta: se usa siempre el panel visible.
const visible = {
  radio: (page: Page, name: string) => page.getByRole("radio", { name }).filter({ visible: true }),
  button: (page: Page, name: string) => page.getByRole("button", { name, exact: true }).filter({ visible: true }),
};

test("sonido de concentración: se pone, cambia, sigue al navegar y se pausa", async ({ page }, info) => {
  await signUp(page, `sonido-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page);
  await startPlan(page);

  await expect(page.getByRole("heading", { name: "Sonido para concentrarte" })).toBeVisible();
  await expect(visible.radio(page, "Ruido marrón")).toBeChecked();

  await visible.button(page, "Poner el sonido").click();
  await expect(visible.button(page, "Pausar el sonido")).toBeVisible();

  // Cambiar de sonido mientras suena: sigue sonando con el nuevo y se recuerda
  await visible.radio(page, "Lluvia").check();
  await expect(page.getByText("Lluvia constante sobre un techo.").filter({ visible: true })).toBeVisible();

  // Sigue sonando al cambiar de pantalla (navegación de la app, sin recargar)
  await page.getByRole("link", { name: "Perfil", exact: true }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Perfil", level: 1 })).toBeVisible();
  await expect(visible.radio(page, "Lluvia")).toBeChecked();
  await visible.button(page, "Pausar el sonido").click();
  await expect(visible.button(page, "Poner el sonido")).toBeVisible();
});
