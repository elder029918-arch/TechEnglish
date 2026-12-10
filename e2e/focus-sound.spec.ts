import { expect, test } from "@playwright/test";
import { signUp, startPlan, takePlacement } from "./helpers";

test("sonido de concentración: se pone, cambia, sigue al navegar y se pausa", async ({ page }, info) => {
  await signUp(page, `sonido-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page);
  await startPlan(page);

  const panel = page.getByRole("region", { name: "Sonido para concentrarte" }).filter({ visible: true });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("radio", { name: "Ruido marrón" })).toBeChecked();

  await panel.getByRole("button", { name: "Poner el sonido", exact: true }).click();
  await expect(panel.getByRole("button", { name: "Pausar el sonido", exact: true })).toBeVisible();

  // Cambiar de sonido mientras suena: sigue sonando con el nuevo y se recuerda
  await panel.getByRole("radio", { name: "Lluvia" }).check();
  await expect(panel.getByText("Lluvia constante sobre un techo.")).toBeVisible();

  // Sigue sonando al cambiar de pantalla (navegación de la app, sin recargar)
  await page.getByRole("link", { name: "Perfil", exact: true }).filter({ visible: true }).click();
  const enPerfil = page.getByRole("region", { name: "Sonido para concentrarte" }).filter({ visible: true });
  await expect(enPerfil.getByRole("radio", { name: "Lluvia" })).toBeChecked();
  await enPerfil.getByRole("button", { name: "Pausar el sonido", exact: true }).click();
  await expect(enPerfil.getByRole("button", { name: "Poner el sonido", exact: true })).toBeVisible();
});
