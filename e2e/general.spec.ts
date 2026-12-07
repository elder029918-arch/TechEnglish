import { expect, test } from "@playwright/test";
import { signUp, startPlan, takePlacement } from "./helpers";

test("inglés general: enfoque en el perfil y contenido nuevo creado con IA", async ({ page }, info) => {
  await signUp(page, `general-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page); // A1
  await startPlan(page);

  // Cambiar el enfoque a inglés general
  await page.goto("/perfil");
  await page.getByLabel("Enfoque del contenido").selectOption("GENERAL");
  await page.getByRole("button", { name: "Guardar ajustes" }).click();
  await expect(page.getByText("Ajustes guardados.")).toBeVisible();

  // Escritura: solo tareas de la vida diaria
  await page.goto("/escritura");
  await expect(page.getByText("Mensajes y correos de la vida diaria")).toBeVisible();
  await expect(page.getByText("0 de 10 completadas")).toBeVisible();
  await expect(page.getByText("No puedo imprimir")).toHaveCount(0);

  // Conversación: escenarios generales; crear uno nuevo con IA y hablar con el personaje
  await page.goto("/conversacion");
  await expect(page.getByRole("heading", { name: "Conversaciones" })).toBeVisible();
  await expect(page.getByText("Llegada al hotel")).toBeVisible();
  await page.getByRole("button", { name: "Crear una conversación nueva con IA" }).click();
  await expect(page).toHaveURL(/\/conversacion\/gen-/);
  await expect(page.getByText("Conversación generada 1")).toBeVisible();
  await expect(page.getByText("hablas con: Panadero")).toBeVisible();

  // Lectura: crear una nueva con IA, responder y aparece en la lista
  await page.goto("/lectura");
  await page.getByRole("button", { name: "Crear una lectura nueva con IA" }).click();
  await expect(page).toHaveURL(/\/lectura\/gen-/);
  await expect(page.getByRole("heading", { name: "Daily reading 1" })).toBeVisible();
  for (const answer of ["Last month", "She walks"]) {
    const q = page.locator("fieldset").filter({ hasText: answer });
    await q.getByRole("radio", { name: answer, exact: true }).check();
    await q.getByRole("button", { name: "Comprobar" }).click();
  }
  await expect(page.getByText("¡Lectura completada!")).toBeVisible();
  await page.getByRole("link", { name: "Ver lecturas" }).click();
  await expect(page.getByText("1 de 11 lecturas completadas.")).toBeVisible();

  // Escritura generada: se abre y se corrige como las demás
  await page.goto("/escritura");
  await page.getByRole("button", { name: "Crear una tarea nueva con IA" }).click();
  await expect(page).toHaveURL(/\/escritura\/gen-/);
  await expect(page.getByRole("heading", { name: "Tarea generada 1" })).toBeVisible();
  await page.getByLabel("Tu respuesta en inglés").fill("Hi Laura, of course I can water your plants this weekend. Could you tell me where the key is? Have a nice trip.");
  await page.getByRole("button", { name: "Corregir" }).click();
  await expect(page.getByText("Respuesta modelo")).toBeVisible();

  // Escucha: frases generales; al crear frases nuevas con IA salen primero
  await page.goto("/escucha");
  await expect(page.getByText("Frase 1 de 5")).toBeVisible();
});
