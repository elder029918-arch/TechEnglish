export type ModuleIcon = "plan" | "phone" | "cards" | "headphones" | "pen" | "book" | "mic" | "briefcase" | "exam";

export interface ModuleInfo {
  href: string;
  title: string;
  summary: string;
  icon: ModuleIcon;
  /** Etapa del plan en que se construye. */
  stage: number;
  ready: boolean;
}

export const MODULES: ModuleInfo[] = [
  { href: "/plan", title: "Plan del día", summary: "Tus bloques de mañana y tarde.", icon: "plan", stage: 9, ready: false },
  { href: "/conversacion", title: "Llamadas", summary: "Llamadas de soporte simuladas por voz.", icon: "phone", stage: 2, ready: false },
  { href: "/vocabulario", title: "Tarjetas", summary: "Vocabulario con repetición espaciada.", icon: "cards", stage: 3, ready: false },
  { href: "/escucha", title: "Escucha", summary: "Dictados y comprensión de audios.", icon: "headphones", stage: 4, ready: false },
  { href: "/escritura", title: "Escritura", summary: "Responde tickets y correos.", icon: "pen", stage: 5, ready: false },
  { href: "/lectura", title: "Lectura", summary: "Artículos de ayuda y correos de clientes.", icon: "book", stage: 6, ready: false },
  { href: "/pronunciacion", title: "Pronunciación", summary: "Lee en voz alta y corrige palabra por palabra.", icon: "mic", stage: 7, ready: false },
  { href: "/entrevista", title: "Entrevista", summary: "Simulacro de entrevista de soporte bilingüe.", icon: "briefcase", stage: 8, ready: false },
  { href: "/examen", title: "Examen semanal", summary: "30 minutos para medir tu nivel.", icon: "exam", stage: 9, ready: false },
];

export function moduleByHref(href: string): ModuleInfo | undefined {
  return MODULES.find((m) => m.href === href);
}
