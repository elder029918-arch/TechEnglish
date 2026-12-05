export interface ModuleInfo {
  href: string;
  title: string;
  summary: string;
  /** Etapa del plan en que se construye. */
  stage: number;
  ready: boolean;
}

export const MODULES: ModuleInfo[] = [
  { href: "/plan", title: "Plan del día", summary: "Tus bloques de mañana y tarde.", stage: 9, ready: false },
  { href: "/conversacion", title: "Conversación", summary: "Llamadas de soporte simuladas por voz.", stage: 2, ready: false },
  { href: "/vocabulario", title: "Vocabulario", summary: "Tarjetas con repetición espaciada.", stage: 3, ready: false },
  { href: "/escucha", title: "Escucha", summary: "Dictados y comprensión de audios.", stage: 4, ready: false },
  { href: "/escritura", title: "Escritura", summary: "Responde tickets y correos.", stage: 5, ready: false },
  { href: "/lectura", title: "Lectura", summary: "Artículos de ayuda y correos de clientes.", stage: 6, ready: false },
  { href: "/pronunciacion", title: "Pronunciación", summary: "Lee en voz alta y corrige palabra por palabra.", stage: 7, ready: false },
  { href: "/entrevista", title: "Entrevista", summary: "Simulacro de entrevista de soporte bilingüe.", stage: 8, ready: false },
  { href: "/examen", title: "Examen semanal", summary: "30 minutos para medir tu nivel.", stage: 9, ready: false },
];
