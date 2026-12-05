import { expect, test } from "@playwright/test";

const password = "clave-segura-123";

test("ruta protegida sin sesión redirige a /login con next", async ({ page }) => {
  await page.goto("/vocabulario");
  await expect(page).toHaveURL(/\/login\?next=%2Fvocabulario/);
  await expect(page.getByRole("heading", { name: "TechEnglish Coach" })).toBeVisible();
});

test("registro, panel, ajustes del regaño y cierre de sesión", async ({ page }, info) => {
  const email = `e2e-${info.project.name}-${Date.now()}@example.com`;
  await page.goto("/login");
  await page.getByText("Crear cuenta", { exact: true }).click();
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page.getByRole("heading", { name: "Panel", level: 1 })).toBeVisible();
  await expect(page.getByText("Nivel A2")).toBeVisible();
  await expect(page.getByRole("meter", { name: "Minutos estudiados hoy" })).toBeVisible();
  await expect(page.getByText("0 días")).toBeVisible();

  // Navegar a ajustes (en celular hay que abrir el menú)
  const menu = page.getByRole("button", { name: "Menú de módulos" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", { name: "Ajustes" }).click();
  await expect(page.getByRole("radio", { name: "Duro" })).toBeChecked();

  await page.getByRole("radio", { name: "Firme" }).check();
  await page.getByLabel("Intentos antes de ver la respuesta").fill("0");
  await page.getByRole("button", { name: "Guardar ajustes" }).click();
  await expect(page.getByText("Ajustes guardados.")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("radio", { name: "Firme" })).toBeChecked();
  await expect(page.getByLabel("Intentos antes de ver la respuesta")).toHaveValue("0");

  // Valor fuera de rango: se muestra el error en español
  await page.getByLabel("Intentos antes de ver la respuesta").evaluate((el: HTMLInputElement) => {
    el.removeAttribute("max");
    el.value = "50";
  });
  await page.getByRole("button", { name: "Guardar ajustes" }).click();
  await expect(page.getByText("Máximo 10 intentos.")).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});

test("contraseña incorrecta muestra error en español", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Correo").fill("nadie@example.com");
  await page.getByLabel("Contraseña").fill("incorrecta-123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Correo" })).toHaveText("Correo o contraseña incorrectos.");
});
