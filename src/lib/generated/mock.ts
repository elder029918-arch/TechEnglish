import type { Topic } from "@/lib/focus";
import type { GenData, GenKind, VocabGen } from "./schemas";

/** Contenido generado de prueba (AI_MOCK=1, pruebas e2e). `n` hace que cada generación sea distinta. */
export function mockGenerate(kind: GenKind, topic: Topic, n: number): GenData[GenKind] {
  const tag = topic === "general" ? "Daily" : "Support";
  switch (kind) {
    case "LISTENING":
      return {
        sentences: Array.from({ length: 10 }, (_, i) => ({
          marked: `${tag} practice sentence number ${["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][i]} is [new] today.`,
          es: `Frase de práctica nueva ${i + 1}.`,
        })),
      } satisfies GenData["LISTENING"];
    case "READING":
      return {
        kind: topic === "general" ? "Correo" : "Artículo de ayuda",
        title: `${tag} reading ${n + 1}`,
        paragraphs: ["Anna moved to a new city last month. She found a quiet apartment near the river.", "Every morning she walks to work and buys a coffee at the corner shop."],
        glossary: [
          { term: "quiet", es: "tranquilo" },
          { term: "corner shop", es: "tienda de la esquina" },
        ],
        questions: [
          { q: "When did Anna move?", correct: "Last month", wrong: ["Last year", "Yesterday", "Next week"], explain: "El texto dice «last month»." },
          { q: "How does she go to work?", correct: "She walks", wrong: ["By bus", "By car", "By train"], explain: "«she walks to work»." },
        ],
      } satisfies GenData["READING"];
    case "WRITING":
      return {
        kind: topic === "general" ? "Correo" : "Ticket",
        title: `Tarea generada ${n + 1}`,
        from: topic === "general" ? "Laura (vecina)" : "Peter (usuario)",
        message: topic === "general" ? "Hi! Can you water my plants this weekend? I am going away." : "Hello, my printer does not print. Can you help me?",
        instruction: "Responde: di que sí puedes ayudar y pregunta un detalle.",
        phrases: ["Hi!", "Of course.", "Could you tell me…?"],
      } satisfies GenData["WRITING"];
    case "SCENARIO":
      return {
        title: `Conversación generada ${n + 1}`,
        summary: "Compras pan en una panadería.",
        studentRole: "a customer at a bakery",
        partnerRole: "the baker",
        partnerLabel: "Panadero",
        customer: "Sam, a friendly baker.",
        problem: "The student buys bread. A loaf costs three dollars. End when they pay and say goodbye.",
        opener: "Good morning! What can I get for you?",
        tips: ["I'd like…", "How much is it?", "Here you are.", "Thank you!"],
      } satisfies GenData["SCENARIO"];
  }
}

export function mockVocab(topic: Topic, n: number): VocabGen {
  return {
    words: Array.from({ length: 15 }, (_, i) => {
      const term = `${topic === "general" ? "everyday" : "support"} word ${n}-${i + 1}`;
      return { term, meaningEs: `palabra generada ${i + 1}`, example: `This is the ${term} in a sentence.`, category: "Generadas" };
    }),
  };
}
