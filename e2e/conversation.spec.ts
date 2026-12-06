import { expect, test } from "@playwright/test";

test("llamada de soporte: regaño, repetir hasta hacerlo bien y registro del progreso", async ({ page }, info) => {
  const email = `call-${info.project.name}-${Date.now()}@example.com`;
  await page.goto("/login");
  await page.getByText("Crear cuenta", { exact: true }).click();
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("clave-segura-123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByRole("heading", { name: /Hola/, level: 1 })).toBeVisible();

  await page.getByRole("link", { name: "Practicar" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Practicar" })).toBeVisible();
  await page.getByRole("link", { name: /Llamadas/ }).click();
  await expect(page.getByRole("heading", { name: "Llamadas de soporte" })).toBeVisible();
  await page.getByRole("link", { name: /Contraseña bloqueada/ }).click();
  await expect(page.getByRole("heading", { name: "Contraseña bloqueada" })).toBeVisible();

  // El cliente abre la llamada (con subtítulo)
  await expect(page.getByText("I can't log in to my email")).toBeVisible();

  // Modo escritura (la voz no está disponible en las pruebas)
  const input = page.getByLabel("Tu respuesta en inglés");
  if (!(await input.isVisible())) await page.getByRole("button", { name: "Escribir en vez de hablar" }).click();

  // 1) Con error: regaño fuerte y hay que repetir
  await input.fill("Hello, I have problem to find your account");
  await page.getByRole("button", { name: "Enviar respuesta" }).click();
  const card = page.getByRole("article", { name: "Corrección del coach" });
  await expect(card.getByRole("alert")).toContainText("¡Mal!");
  await expect(card.getByText("Artículos")).toBeVisible();
  await expect(card.getByText("«Problem» es contable")).toBeVisible();
  await expect(page.getByText("Repite tu respuesta corregida (intento 2 de 3).")).toBeVisible();

  // 2) Corregido: felicita y el cliente responde
  await input.fill("Hello, I have a problem finding your account. Can I have your employee ID?");
  await page.getByRole("button", { name: "Enviar respuesta" }).click();
  await expect(card.getByRole("status")).toHaveText("¡Por fin! Correcto en 2 intentos. Sigue así.");
  await expect(page.getByText("Okay. What should I do now?")).toBeVisible();

  // 3) Cierre de la llamada
  await input.fill("Your account is unlocked. Have a nice day!");
  await page.getByRole("button", { name: "Enviar respuesta" }).click();
  await expect(page.getByRole("heading", { name: "Llamada terminada" })).toBeVisible();
  await expect(page.getByText("Thank you so much. Bye!")).toBeVisible();

  // Los errores quedan registrados en el progreso
  await page.getByRole("link", { name: "Ver progreso" }).click();
  await expect(page.getByRole("heading", { name: "Mi progreso" })).toBeVisible();
  await expect(page.getByText("Artículos · 1")).toBeVisible();
});
