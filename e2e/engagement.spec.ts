import { expect, test } from "@playwright/test";
import { signUp, startPlan, takePlacement } from "./helpers";

test("XP del día, repaso de mis errores, reto de 60 s y nivel por habilidad", async ({ page }, info) => {
  await signUp(page, `motiva-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page); // A1
  await startPlan(page);

  // XP: empieza en cero; la racha y el nivel por habilidad se ven en el inicio
  await page.goto("/");
  await expect(page.getByTestId("xp-hoy")).toHaveText("0 / 240 XP");
  await expect(page.getByRole("list", { name: "Nivel por habilidad" })).toBeVisible();

  // Un error en escritura queda registrado; al corregirlo se ganan 5 XP (aviso arriba)
  await page.goto("/escritura/w-a1-1");
  const area = page.getByLabel("Tu respuesta en inglés");
  await area.fill("Hello Ana. The printer is old and he don't print. Please restart the printer now, thank you very much.");
  await page.getByRole("button", { name: "Corregir" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "¡Mal!" })).toBeVisible();
  await area.fill("Hello Ana. The printer is old and it does not print. Please restart the printer now, thank you very much.");
  await page.getByRole("button", { name: "Enviar corrección" }).click();
  await expect(page.getByRole("status").filter({ hasText: "+5 XP" })).toBeVisible();

  // Repaso de mis errores: elegir mal → regaño y escribirlo; bien → felicitación
  await page.goto("/repaso");
  await expect(page.getByText("Error 1 de 1")).toBeVisible();
  await expect(page.getByTestId("error-original")).toHaveText("he don't");
  await page.getByRole("button", { name: "he don't", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "¡Mal!" })).toBeVisible();
  await page.getByLabel("Escríbelo bien").fill("he doesn't");
  await page.getByRole("button", { name: "Comprobar de nuevo" }).click();
  await expect(page.getByText("Correcto en 2 intentos")).toBeVisible();
  await page.getByRole("button", { name: "Ver resultado" }).click();
  await expect(page.getByText("¡Repaso terminado!")).toBeVisible();

  // Reto rápido: se juega contra el reloj (el reloj se adelanta en la prueba)
  await page.clock.install();
  await page.goto("/reto");
  await expect(page.getByText("Tu récord: 0 puntos")).toBeVisible();
  await page.getByRole("button", { name: "¡Empezar!" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  for (let i = 0; i < 3; i++) {
    const q = page.getByRole("article", { name: "Pregunta del reto" });
    await q.getByRole("button").last().click();
    await page.clock.runFor(1000);
  }
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("puntos-reto")).toBeVisible();
  await expect(page.getByText(/de 3 correctas/)).toBeVisible();
  await page.getByRole("button", { name: "Jugar otra vez" }).click();
  await expect(page.getByRole("button", { name: "¡Empezar!" })).toBeVisible();

  // Progreso: nivel por habilidad con datos de escritura
  await page.goto("/progreso");
  await expect(page.getByRole("heading", { name: "Nivel por habilidad" })).toBeVisible();
  await expect(page.getByTestId("habilidad-writing")).toContainText("Escritura");
});
