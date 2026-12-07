import type { Level } from "@/lib/levels";

/**
 * Banco de la evaluación inicial. Las respuestas correctas (`answer`) solo se usan en el
 * servidor; al navegador se envía `publicItems()` sin ellas.
 */
export interface PlacementItem {
  id: string;
  level: Level;
  kind: "grammar" | "listening";
  /** Pregunta básica para detectar si está antes de A1 (cuenta como A1). */
  starter?: boolean;
  /** Pregunta (gramática: frase con hueco ___). */
  prompt: string;
  /** Solo escucha: lo que dice la voz. */
  audio?: string;
  options: string[];
  answer: number;
}

export const PLACEMENT_ITEMS: PlacementItem[] = [
  // Inglés GENERAL (no técnico): mide el nivel real, sin importar el enfoque elegido.
  // --- Principiante (antes de A1): lo más básico ---
  { id: "s1", level: "A1", starter: true, kind: "grammar", prompt: "Hello! I ___ Carlos.", options: ["am", "is", "are", "be"], answer: 0 },
  { id: "s2", level: "A1", starter: true, kind: "grammar", prompt: "This is my sister. ___ name is Laura.", options: ["Her", "His", "She", "Your"], answer: 0 },
  { id: "s3", level: "A1", starter: true, kind: "grammar", prompt: "One, two, three, ___, five.", options: ["four", "for", "fourth", "forty"], answer: 0 },
  // --- A1 ---
  { id: "g1", level: "A1", kind: "grammar", prompt: "My parents ___ from Mexico.", options: ["are", "is", "am", "be"], answer: 0 },
  { id: "g2", level: "A1", kind: "grammar", prompt: "___ you like coffee?", options: ["Do", "Are", "Does", "Is"], answer: 0 },
  { id: "g3", level: "A1", kind: "grammar", prompt: "The keys are ___ the table.", options: ["on", "at", "of", "to"], answer: 0 },
  { id: "g4", level: "A1", kind: "grammar", prompt: "She ___ two children.", options: ["has", "have", "is", "having"], answer: 0 },
  { id: "l1", level: "A1", kind: "listening", audio: "Hi, I'm Tom. I live in London and I have a dog.", prompt: "Where does Tom live?", options: ["In London", "In New York", "With his dog", "In a hotel"], answer: 0 },
  // --- A2 ---
  { id: "g5", level: "A2", kind: "grammar", prompt: "Last weekend we ___ to the beach.", options: ["went", "go", "goes", "are going"], answer: 0 },
  { id: "g6", level: "A2", kind: "grammar", prompt: "This restaurant is ___ than the one near my house.", options: ["cheaper", "more cheap", "cheapest", "more cheaper"], answer: 0 },
  { id: "g7", level: "A2", kind: "grammar", prompt: "There ___ any milk in the fridge.", options: ["isn't", "aren't", "not is", "don't"], answer: 0 },
  { id: "g8", level: "A2", kind: "grammar", prompt: "Did you ___ the movie last night?", options: ["watch", "watched", "watching", "watches"], answer: 0 },
  { id: "l2", level: "A2", kind: "listening", audio: "Sorry, I'm going to be late. The bus didn't come, so I'm taking a taxi. I'll be there at eight.", prompt: "Why is the person late?", options: ["The bus didn't come", "The taxi was late", "They woke up late", "It's eight o'clock"], answer: 0 },
  // --- B1 ---
  { id: "g9", level: "B1", kind: "grammar", prompt: "If it rains tomorrow, we ___ at home.", options: ["will stay", "stayed", "would stayed", "staying"], answer: 0 },
  { id: "g10", level: "B1", kind: "grammar", prompt: "I've lived in this city ___ five years.", options: ["for", "since", "during", "from"], answer: 0 },
  { id: "g11", level: "B1", kind: "grammar", prompt: "This bridge ___ in 1950.", options: ["was built", "built", "has built", "is building"], answer: 0 },
  { id: "g12", level: "B1", kind: "grammar", prompt: "Could you tell me where the station ___?", options: ["is", "is it", "does it", "are"], answer: 0 },
  { id: "l3", level: "B1", kind: "listening", audio: "I wanted to book a table for Friday, but they were full, so we're going to try the Italian place on Saturday instead.", prompt: "What are they going to do?", options: ["Try another restaurant on Saturday", "Eat at home on Friday", "Book the same restaurant for Saturday", "Cancel their plans"], answer: 0 },
  { id: "l4", level: "B1", kind: "listening", audio: "The doctor said I need to rest for a few days and drink plenty of water, but I don't need any antibiotics.", prompt: "What did the doctor say?", options: ["Rest and drink water", "Take antibiotics", "Go back to work", "Come back tomorrow"], answer: 0 },
  // --- B2 ---
  { id: "g13", level: "B2", kind: "grammar", prompt: "By the time we arrived, the film ___.", options: ["had already started", "already starts", "has already started", "was already start"], answer: 0 },
  { id: "g14", level: "B2", kind: "grammar", prompt: "I'd rather you ___ anyone about the surprise party.", options: ["didn't tell", "don't tell", "not tell", "won't tell"], answer: 0 },
  { id: "g15", level: "B2", kind: "grammar", prompt: "My neighbour, ___ son is a pilot, travels a lot.", options: ["whose", "who", "which", "that"], answer: 0 },
  { id: "g16", level: "B2", kind: "grammar", prompt: "I'm really looking forward ___ you next month.", options: ["to seeing", "to see", "seeing", "for seeing"], answer: 0 },
  { id: "l5", level: "B2", kind: "listening", audio: "Although the flight was delayed by three hours, the airline gave everyone a meal voucher, so most passengers didn't complain.", prompt: "Why didn't most passengers complain?", options: ["They got a meal voucher", "The flight was on time", "The delay was short", "They changed airlines"], answer: 0 },
  // --- C1 ---
  { id: "g17", level: "C1", kind: "grammar", prompt: "___ I known about the traffic, I would have left earlier.", options: ["Had", "If", "Should", "Were"], answer: 0 },
  { id: "g18", level: "C1", kind: "grammar", prompt: "Not only ___ late, but she also forgot the tickets.", options: ["did she arrive", "she arrived", "she did arrive", "had arrived she"], answer: 0 },
  { id: "g19", level: "C1", kind: "grammar", prompt: "The new law has been widely criticised, but the government refuses to ___ down.", options: ["back", "put", "take", "set"], answer: 0 },
  { id: "g20", level: "C1", kind: "grammar", prompt: "Hardly ___ home when it started to pour.", options: ["had we got", "we had got", "did we got", "we got"], answer: 0 },
  { id: "l6", level: "C1", kind: "listening", audio: "Had it not been for my sister's advice, I would never have taken the job abroad, which turned out to be the best decision of my life.", prompt: "What does the speaker mean?", options: ["Their sister convinced them, and it went well", "They regret taking the job", "Their sister took a job abroad", "They didn't follow the advice"], answer: 0 },
];

/** Baraja las opciones de forma determinista (misma semilla = mismo orden). */
function shuffled<T>(arr: T[], seed: string): { value: T; original: number }[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = arr.map((value, original) => ({ value, original }));
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface PublicItem {
  id: string;
  kind: PlacementItem["kind"];
  prompt: string;
  audio?: string;
  /** Opciones ya barajadas; `value` es el índice original que se envía al servidor. */
  options: { label: string; value: number }[];
}

/** Ítems sin la respuesta correcta y con las opciones barajadas (la correcta no queda siempre primero). */
export function publicItems(): PublicItem[] {
  // Primero toda la gramática y luego la escucha, de menor a mayor nivel.
  const ordered = [...PLACEMENT_ITEMS.filter((i) => i.kind === "grammar"), ...PLACEMENT_ITEMS.filter((i) => i.kind === "listening")];
  return ordered.map((it) => ({
    id: it.id,
    kind: it.kind,
    prompt: it.prompt,
    audio: it.audio,
    options: shuffled(it.options, it.id).map((o) => ({ label: o.value, value: o.original })),
  }));
}
