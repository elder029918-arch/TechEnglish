/** Enfoque del contenido. */
export const FOCUSES = ["IT", "GENERAL", "MIXED"] as const;
export type Focus = (typeof FOCUSES)[number];
/** Tema de cada ejercicio del banco. */
export type Topic = "it" | "general";

export const FOCUS_INFO: Record<Focus, { label: string; description: string }> = {
  IT: { label: "Soporte TI", description: "Llamadas, tickets y textos de soporte técnico." },
  GENERAL: { label: "Inglés general", description: "Vida diaria: viajes, compras, salud, trabajo, conversación social." },
  MIXED: { label: "Mixto", description: "Las dos cosas: soporte TI e inglés de la vida diaria." },
};

/** ¿Este tema entra en el enfoque elegido? */
export function inFocus(topic: Topic | undefined, focus: Focus): boolean {
  const t = topic ?? "it";
  return focus === "MIXED" || (focus === "IT" ? t === "it" : t === "general");
}

/** Filtra por enfoque y, en mixto, intercala TI y general (uno y uno) conservando el orden de cada tema. */
export function focusOrder<T extends { topic?: Topic }>(items: T[], focus: Focus): T[] {
  if (focus !== "MIXED") return items.filter((x) => inFocus(x.topic, focus));
  const it = items.filter((x) => (x.topic ?? "it") === "it");
  const gen = items.filter((x) => x.topic === "general");
  const out: T[] = [];
  for (let i = 0; i < Math.max(it.length, gen.length); i++) {
    if (it[i]) out.push(it[i]);
    if (gen[i]) out.push(gen[i]);
  }
  return out;
}

/** Tema para contenido nuevo generado: en mixto se alterna. */
export function topicFor(focus: Focus, n: number): Topic {
  if (focus === "IT") return "it";
  if (focus === "GENERAL") return "general";
  return n % 2 === 0 ? "general" : "it";
}
