import { expect, test, type Page } from "@playwright/test";
import { buildExam, weekSeed } from "../src/lib/exam/build";
import { PLACEMENT_ITEMS } from "../src/lib/placement/bank";
import { READING_TEXTS } from "../src/lib/reading/texts";
import { signUp, startPlan, takePlacement } from "./helpers";

async function newA1User(page: Page, tag: string, project: string) {
  await signUp(page, `${tag}-${project}-${Date.now()}@example.com`);
  await takePlacement(page); // todo «No lo sé» → A1
  await startPlan(page);
}

test("escritura, lectura y plan del día", async ({ page }, info) => {
  await newA1User(page, "mods1", info.project.name);

  // Plan del día: bloques de mañana y tarde, y el siguiente en la pantalla de inicio
  await expect(page.getByRole("link", { name: "Ver el plan completo" })).toBeVisible();
  await page.goto("/plan");
  await expect(page.getByRole("heading", { name: "Plan del día" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Mañana/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Tarde/ })).toBeVisible();
  await expect(page.getByText("Tarjetas de vocabulario").first()).toBeVisible();

  // Escritura: error → regaño, corregir → aceptado con respuesta modelo
  await page.goto("/escritura/w-a1-1");
  await expect(page.getByRole("heading", { name: "No puedo imprimir" })).toBeVisible();
  const area = page.getByLabel("Tu respuesta en inglés");
  await area.fill("Hello Ana, I understand. The printer don't work and he don't print. What is the name of the printer? Please restart it now.");
  await page.getByRole("button", { name: "Corregir" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "¡Mal!" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Errores" })).toContainText("Gramática");
  await area.fill("Hello Ana, I understand. The printer does not work. What is the name of the printer? Please restart the printer now. Thank you.");
  await page.getByRole("button", { name: "Enviar corrección" }).click();
  await expect(page.getByText("¡Por fin! Correcto en 2 intentos.")).toBeVisible();
  await expect(page.getByText("Respuesta modelo")).toBeVisible();
  await page.getByRole("link", { name: "Ver tareas" }).click();
  await expect(page.getByText("1 de 20 completadas")).toBeVisible();

  // Lectura: glosario → tarjeta; respuesta mal → regaño; todas bien → completada
  const text = READING_TEXTS.find((t) => t.id === "r-a1-1")!;
  await page.goto("/lectura/r-a1-1");
  await page.getByRole("button", { name: "save: ver significado" }).click();
  await expect(page.getByRole("complementary", { name: "Glosario" })).toContainText("guardar");
  await page.getByRole("button", { name: "Guardar en tarjetas" }).click();
  await expect(page.getByText("Guardada en tus tarjetas")).toBeVisible();
  const q1 = page.locator("fieldset").nth(0);
  await q1.getByRole("radio", { name: text.questions[0].options[1] }).check();
  await q1.getByRole("button", { name: "Comprobar" }).click();
  await expect(q1.getByRole("alert")).toContainText("¡Mal!");
  for (let i = 0; i < 3; i++) {
    const fs = page.locator("fieldset").nth(i);
    await fs.getByRole("radio", { name: text.questions[i].options[0] }).check();
    await fs.getByRole("button", { name: "Comprobar" }).click();
    await expect(fs.getByText(text.questions[i].explain)).toBeVisible();
  }
  await expect(page.getByText("¡Lectura completada!")).toBeVisible();
  await expect(page.getByText("2 de 3 a la primera.")).toBeVisible();
});

test("pronunciación (voz simulada) y entrevista", async ({ page }, info) => {
  // Reconocimiento de voz falso: devuelve las frases de window.__transcripts en orden.
  await page.addInitScript(() => {
    const w = window as unknown as { __transcripts: string[]; SpeechRecognition: unknown; webkitSpeechRecognition: unknown };
    w.__transcripts = [];
    class FakeRecognition {
      lang = "";
      interimResults = false;
      continuous = false;
      maxAlternatives = 1;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      // Como el real: entrega lo dicho y sigue escuchando hasta que se detiene.
      start() {
        const t = w.__transcripts.shift() ?? "";
        setTimeout(() => this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: t }, length: 1 }] }), 50);
      }
      stop() {
        setTimeout(() => this.onend?.(), 10);
      }
      abort() {}
    }
    w.SpeechRecognition = FakeRecognition;
    w.webkitSpeechRecognition = FakeRecognition;
  });
  await newA1User(page, "mods2", info.project.name);

  await page.goto("/pronunciacion");
  await expect(page.getByRole("heading", { name: "Pronunciación" })).toBeVisible();
  await expect(page.getByTestId("frase-pronunciar")).toHaveText("Please restart your computer.");
  await page.evaluate(() => ((window as unknown as { __transcripts: string[] }).__transcripts = ["please restart computer", "Please restart your computer."]));
  await page.getByRole("button", { name: "Grabar mi voz" }).click();
  await page.waitForTimeout(300); // deja que «hable» antes de tocar terminar
  await page.getByRole("button", { name: "Escuchando… toca para terminar" }).click();
  const scold = page.getByRole("alert").filter({ hasText: "¡Mal!" });
  await expect(scold).toContainText("¡Mal! No se entiende: your");
  await expect(scold).toContainText("(75%)");
  await expect(page.getByRole("button", { name: "your: no se entendió, escuchar" })).toBeVisible();
  await page.getByRole("button", { name: "Intentar de nuevo" }).click();
  // Sin tocar: termina solo tras unos segundos de silencio.
  await expect(page.getByRole("status").filter({ hasText: "(100%)" })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("status").filter({ hasText: "(100%)" })).toBeVisible();
  await page.getByRole("button", { name: "Siguiente frase" }).click();
  await expect(page.getByText("Frase 2 de 5")).toBeVisible();

  await page.goto("/entrevista");
  await page.getByRole("button", { name: "Empezar entrevista" }).click();
  await expect(page.getByText("Tell me about yourself.")).toBeVisible();
  const answer = page.getByLabel("Tu respuesta en inglés");
  await answer.fill("My name is Elder. I am a systems engineer and my boss say I am good. He don't like slow computers.");
  await page.getByRole("button", { name: "Enviar respuesta" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "¡Mal!" })).toBeVisible();
  await answer.fill("My name is Elder. I am a systems engineer with five years of experience in IT support. I help users every day.");
  await page.getByRole("button", { name: "Enviar de nuevo" }).click();
  await expect(page.getByText("¡Por fin! Correcto en 2 intentos.")).toBeVisible();
  await page.getByRole("button", { name: "Siguiente pregunta" }).click();
  await expect(page.getByText("Pregunta 2 de")).toBeVisible();
});

test("examen semanal: sube de nivel, ajusta el plan y aparece en el progreso", async ({ page }, info) => {
  await newA1User(page, "mods3", info.project.name);
  const paper = buildExam("A1", weekSeed(new Date()), "MIXED");

  await page.goto("/examen");
  await page.getByRole("button", { name: "Empezar examen" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  for (const g of paper.grammar) {
    const item = PLACEMENT_ITEMS.find((i) => i.id === g.id)!;
    await page.locator("fieldset").filter({ hasText: g.prompt }).getByRole("radio", { name: item.options[item.answer], exact: true }).check();
  }
  await page.getByRole("button", { name: "Siguiente sección" }).click();
  for (const v of paper.vocab) {
    await page.locator("fieldset").filter({ hasText: v.meaningEs }).getByRole("radio", { name: v.id, exact: true }).check();
  }
  await page.getByRole("button", { name: "Siguiente sección" }).click();
  for (let i = 0; i < paper.listening.length; i++) await page.getByLabel(`Dictado ${i + 1}`).fill(paper.listening[i].text);
  await page.getByRole("button", { name: "Siguiente sección" }).click();
  const reading = READING_TEXTS.find((t) => t.id === paper.reading.id)!;
  for (let i = 0; i < reading.questions.length; i++) {
    await page.locator("fieldset").nth(i).getByRole("radio", { name: reading.questions[i].options[0], exact: true }).check();
  }
  await page.getByRole("button", { name: "Siguiente sección" }).click();
  await page.getByLabel(/Tu respuesta/).fill("Hello, thank you for your message. I am checking the problem now and I will send you an update very soon. Best regards.");
  await page.getByRole("button", { name: "Entregar examen" }).click();

  await expect(page.getByText("¡Subiste de nivel!")).toBeVisible();
  await expect(page.getByTestId("nivel-examen")).toHaveText("A2");
  await page.getByRole("link", { name: "Ver mi plan ajustado" }).click();
  await expect(page.getByRole("heading", { name: "Plan del día" })).toBeVisible();

  await page.goto("/progreso");
  await expect(page.getByText("Examen semanal ·")).toBeVisible();
  await expect(page.getByText("Nivel estimado")).toBeVisible();
  await expect(page.locator("p.text-3xl")).toHaveText("A2");
});
