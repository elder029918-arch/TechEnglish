import type { Level } from "@/lib/levels";

/**
 * Banco de la evaluación inicial. Las respuestas correctas (`answer`) solo se usan en el
 * servidor; al navegador se envía `publicItems()` sin ellas.
 */
export interface PlacementItem {
  id: string;
  level: Level;
  kind: "grammar" | "listening";
  /** Pregunta (gramática: frase con hueco ___). */
  prompt: string;
  /** Solo escucha: lo que dice la voz. */
  audio?: string;
  options: string[];
  answer: number;
}

export const PLACEMENT_ITEMS: PlacementItem[] = [
  // --- A1 ---
  { id: "g1", level: "A1", kind: "grammar", prompt: "My name ___ Ana. I work in IT.", options: ["is", "are", "am", "be"], answer: 0 },
  { id: "g2", level: "A1", kind: "grammar", prompt: "___ you restart the computer, please?", options: ["Can", "Do", "Are", "Does"], answer: 0 },
  { id: "g3", level: "A1", kind: "grammar", prompt: "The printer is ___ the desk.", options: ["on", "at", "of", "to"], answer: 0 },
  { id: "g4", level: "A1", kind: "grammar", prompt: "I ___ a new laptop.", options: ["have", "has", "am", "having"], answer: 0 },
  { id: "l1", level: "A1", kind: "listening", audio: "Please turn on your computer.", prompt: "What does the person ask?", options: ["To turn on the computer", "To turn off the computer", "To buy a computer", "To call the office"], answer: 0 },
  // --- A2 ---
  { id: "g5", level: "A2", kind: "grammar", prompt: "Yesterday I ___ the password for three users.", options: ["reset", "resets", "am resetting", "will reset"], answer: 0 },
  { id: "g6", level: "A2", kind: "grammar", prompt: "The new server is ___ than the old one.", options: ["faster", "more fast", "fastest", "more faster"], answer: 0 },
  { id: "g7", level: "A2", kind: "grammar", prompt: "There ___ any errors in the log.", options: ["aren't", "isn't", "not are", "don't"], answer: 0 },
  { id: "g8", level: "A2", kind: "grammar", prompt: "Did you ___ the update?", options: ["install", "installed", "installing", "installs"], answer: 0 },
  { id: "l2", level: "A2", kind: "listening", audio: "My email is not working since this morning, and I have a meeting at ten.", prompt: "When did the problem start?", options: ["This morning", "At ten", "Last night", "Yesterday"], answer: 0 },
  // --- B1 ---
  { id: "g9", level: "B1", kind: "grammar", prompt: "If the VPN fails again, ___ the help desk.", options: ["call", "you called", "would call", "calling"], answer: 0 },
  { id: "g10", level: "B1", kind: "grammar", prompt: "I've been working on this ticket ___ two hours.", options: ["for", "since", "during", "from"], answer: 0 },
  { id: "g11", level: "B1", kind: "grammar", prompt: "The issue ___ by the network team last week.", options: ["was fixed", "fixed", "has fixed", "is fixing"], answer: 0 },
  { id: "g12", level: "B1", kind: "grammar", prompt: "Could you tell me what the error message ___?", options: ["says", "does it say", "say", "is saying it"], answer: 0 },
  { id: "l3", level: "B1", kind: "listening", audio: "I tried to log in three times, and now the system says my account is locked.", prompt: "Why can't the user log in?", options: ["The account is locked", "The password expired", "The system is down", "The user forgot the username"], answer: 0 },
  { id: "l4", level: "B1", kind: "listening", audio: "Could you check whether the printer on the second floor is connected to the network? It keeps showing offline.", prompt: "What is the problem with the printer?", options: ["It shows as offline", "It has no paper", "It prints very slowly", "It is on the wrong floor"], answer: 0 },
  // --- B2 ---
  { id: "g13", level: "B2", kind: "grammar", prompt: "By the time the user called back, we ___ the problem.", options: ["had already solved", "already solve", "have already solved", "were already solving"], answer: 0 },
  { id: "g14", level: "B2", kind: "grammar", prompt: "I'd rather you ___ the laptop until we've backed up the data.", options: ["didn't restart", "don't restart", "not restart", "won't restart"], answer: 0 },
  { id: "g15", level: "B2", kind: "grammar", prompt: "The outage, ___ affected 300 users, lasted two hours.", options: ["which", "that", "what", "who"], answer: 0 },
  { id: "g16", level: "B2", kind: "grammar", prompt: "We need to ___ this ticket to the network team.", options: ["escalate", "raise up", "scale", "elevate"], answer: 0 },
  { id: "l5", level: "B2", kind: "listening", audio: "We're rolling out the update tonight, so if anything breaks, users should open a ticket rather than calling the help desk directly.", prompt: "What should users do if something breaks?", options: ["Open a ticket", "Call the help desk", "Wait until tonight", "Roll back the update"], answer: 0 },
  // --- C1 ---
  { id: "g17", level: "C1", kind: "grammar", prompt: "___ the patch been tested properly, the outage would never have happened.", options: ["Had", "If", "Should", "Were"], answer: 0 },
  { id: "g18", level: "C1", kind: "grammar", prompt: "Not only ___ the backup, but they also deleted the logs.", options: ["did they delete", "they deleted", "they did delete", "had deleted they"], answer: 0 },
  { id: "g19", level: "C1", kind: "grammar", prompt: "We need a workaround that doesn't ___ security.", options: ["compromise", "comprise", "compromit", "commit"], answer: 0 },
  { id: "g20", level: "C1", kind: "grammar", prompt: "Hardly ___ the system when it crashed again.", options: ["had we restarted", "we had restarted", "did we restarted", "we restarted"], answer: 0 },
  { id: "l6", level: "C1", kind: "listening", audio: "Had we not migrated the mailboxes ahead of schedule, the licensing change would have left half the department without access.", prompt: "What does the speaker mean?", options: ["Migrating early prevented a problem", "The migration caused the problem", "Half the department lost access", "The licensing change was cancelled"], answer: 0 },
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
