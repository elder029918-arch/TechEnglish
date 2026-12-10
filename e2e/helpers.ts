import { expect, type Page } from "@playwright/test";
import { PLACEMENT_ITEMS } from "../src/lib/placement/bank";

export const PASSWORD = "clave-segura-123";

/** Estas opciones son las de /bienvenida. Por defecto: adulto «Intermedio», así las pruebas siguen en la evaluación. */
export async function signUp(page: Page, email: string, { age = 30, knowledge = "Intermedio" }: { age?: number; knowledge?: "Desde cero" | "Intermedio" | "Medio" | "Avanzado" } = {}) {
  await page.goto("/login");
  await page.getByText("Crear cuenta", { exact: true }).click();
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  // Usuario nuevo: primero la bienvenida (edad y cuánto inglés sabe)
  await expect(page.getByRole("heading", { name: "Cuéntanos de ti" })).toBeVisible();
  await page.getByLabel("¿Cuántos años tienes?").fill(String(age));
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("radio", { name: knowledge, exact: true }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  // «Desde cero» va directo al camino; los demás hacen la evaluación de nivel.
  if (knowledge !== "Desde cero") await expect(page.getByRole("heading", { name: "Antes de empezar, midamos tu nivel" })).toBeVisible();
}

/**
 * Responde la evaluación. `knownLevels`: niveles cuyas preguntas responde bien; el resto, «No lo sé».
 * `writing`: texto de la escritura (vacío = omitir).
 */
/** Por defecto domina solo A1 (queda en A1). Con `[]` no sabe nada: principiante, antes de A1. */
export async function takePlacement(page: Page, knownLevels: string[] = ["A1"], writing = "", speaking: string[] = []) {
  await page.getByRole("button", { name: "Empezar evaluación" }).click();
  for (let n = 0; n < PLACEMENT_ITEMS.length; n++) {
    const prompt = (await page.locator("fieldset p.text-xl").innerText()).trim();
    const item = PLACEMENT_ITEMS.find((i) => i.prompt === prompt);
    if (!item) throw new Error(`Pregunta desconocida: ${prompt}`);
    const label = knownLevels.includes(item.level) ? item.options[item.answer] : "No lo sé";
    await page.getByRole("radio", { name: label, exact: true }).check();
    await page.getByRole("button", { name: /Siguiente|Ir a la escritura/ }).click();
  }
  // Parte hablada: se responde escribiendo (en las pruebas no hay micrófono) o se salta.
  await expect(page.getByRole("heading", { name: "Parte hablada" })).toBeVisible();
  await answerSpeaking(page, speaking, 2);
  await expect(page.getByRole("heading", { name: "Última parte: escritura" })).toBeVisible();
  if (writing) {
    await page.getByLabel("Tu respuesta en inglés").fill(writing);
    await page.getByRole("button", { name: "Terminar y ver mi nivel" }).click();
  } else {
    await page.getByRole("button", { name: /omitir/ }).click();
  }
  await expect(page.getByText("Tu nivel", { exact: true })).toBeVisible();
}

export async function startPlan(page: Page) {
  await page.getByRole("button", { name: "Empezar mi plan" }).click();
  await expect(page.getByRole("heading", { name: /Hola/, level: 1 })).toBeVisible();
}

/** Responde las preguntas habladas por escrito (o las salta si no hay texto). */
export async function answerSpeaking(page: Page, answers: string[], count: number) {
  for (let i = 0; i < count; i++) {
    await expect(page.getByTestId("pregunta-hablada")).toBeVisible();
    const text = answers[i];
    if (!text) {
      await page.getByRole("button", { name: "No sé qué decir (saltar)" }).click();
      continue;
    }
    const toText = page.getByRole("button", { name: "Prefiero escribir" });
    if (await toText.isVisible()) await toText.click();
    await page.getByLabel("Tu respuesta en inglés (escrita)").fill(text);
    await page.getByRole("button", { name: i + 1 < count ? "Siguiente pregunta" : "Ir a la escritura" }).click();
  }
}
