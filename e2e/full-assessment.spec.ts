import { expect, test } from "@playwright/test";
import { FULL_ITEMS } from "../src/lib/assessment/fullBank";
import { answerSpeaking, signUp, startPlan, takePlacement } from "./helpers";

test("evaluación completa: adaptativa, hablada y escrita; resultado por habilidad y se puede aplicar", async ({ page }, info) => {
  await signUp(page, `completa-${info.project.name}-${Date.now()}@example.com`);
  await takePlacement(page); // A1
  await startPlan(page);

  // Desde el progreso (abajo) se abre la evaluación completa
  await page.getByRole("link", { name: "Progreso" }).filter({ visible: true }).click();
  await page.getByRole("link", { name: /Evaluación completa/ }).click();
  await expect(page.getByRole("heading", { name: "¿Cuál es tu nivel real de inglés?" })).toBeVisible();
  await page.getByRole("button", { name: "Empezar evaluación completa" }).click();

  // Responde bien todo hasta B1 y «No lo sé» por encima → comprensión B1
  const known = ["A1", "A2", "B1"];
  for (let n = 0; n < 40; n++) {
    const q = page.getByTestId("pregunta-completa");
    const speakingVisible = await page.getByTestId("pregunta-hablada").isVisible();
    if (speakingVisible) break;
    await expect(q.or(page.getByTestId("pregunta-hablada"))).toBeVisible();
    if (await page.getByTestId("pregunta-hablada").isVisible()) break;
    const prompt = (await q.innerText()).trim();
    const passage = (await page.getByTestId("texto-lectura").isVisible()) ? (await page.getByTestId("texto-lectura").innerText()).trim() : undefined;
    const item = FULL_ITEMS.find((i) => i.prompt === prompt && (!passage || i.passage === passage));
    if (!item) throw new Error(`Pregunta desconocida: ${prompt}`);
    const label = known.includes(item.level) ? item.options[0] : "No lo sé";
    await page.getByRole("radio", { name: label, exact: true }).check();
    await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  }

  // Parte hablada (3) y escritura
  await answerSpeaking(
    page,
    [
      "My name is Elder, I am from Colombia and I work as a systems engineer in a bank in Bogota.",
      "Last weekend I went to the countryside with my family. We had lunch by the river and played cards in the evening.",
      "I prefer working from home because I save two hours of traffic every day, but I miss my colleagues sometimes.",
    ],
    3,
  );
  await page
    .getByLabel("Tu texto en inglés")
    .fill("Hi Laura! You should visit Cartagena. The old city is beautiful, the food is delicious and the beaches are amazing. I went there last year with my family and we loved it.");
  await page.getByRole("button", { name: "Terminar y ver mi nivel" }).click();

  await expect(page.getByTestId("nivel-completo")).toHaveText("B1");
  await expect(page.getByRole("heading", { name: "Por habilidad" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Expresión oral: / })).toBeVisible();
  await expect(page.getByRole("link", { name: /Cambridge English/ })).toHaveAttribute("href", "https://www.cambridgeenglish.org/es/test-your-english/");

  // Se usa en el plan
  await page.getByRole("button", { name: "Usar este nivel en mi plan" }).click();
  await expect(page.getByText("Listo: tu plan ahora es nivel B1.")).toBeVisible();
  await page.getByRole("link", { name: "Perfil", exact: true }).filter({ visible: true }).click();
  await expect(page.getByText("Nivel B1 · meta B2")).toBeVisible();
  await expect(page.getByRole("link", { name: /Evaluación completa: mi nivel real/ })).toBeVisible();
});
