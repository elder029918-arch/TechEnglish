import type { Skill } from "@/lib/exam/scoring";

export type PlanModule = "VOCABULARY" | "LISTENING" | "READING" | "WRITING" | "CONVERSATION" | "PRONUNCIATION" | "INTERVIEW" | "EXAM";
export type PlanShift = "mañana" | "tarde";

export interface PlanBlock {
  id: string;
  shift: PlanShift;
  module: PlanModule;
  minutes: number;
  /** Por qué tiene más tiempo hoy (refuerzo), si aplica. */
  reason?: string;
}

export const MODULE_HREF: Record<PlanModule, string> = {
  VOCABULARY: "/vocabulario",
  LISTENING: "/escucha",
  READING: "/lectura",
  WRITING: "/escritura",
  CONVERSATION: "/conversacion",
  PRONUNCIATION: "/pronunciacion",
  INTERVIEW: "/entrevista",
  EXAM: "/examen",
};

export const MODULE_TITLE: Record<PlanModule, string> = {
  VOCABULARY: "Tarjetas de vocabulario",
  LISTENING: "Escucha: dictados",
  READING: "Lectura con glosario",
  WRITING: "Escritura: tickets y correos",
  CONVERSATION: "Llamadas de soporte",
  PRONUNCIATION: "Pronunciación",
  INTERVIEW: "Simulacro de entrevista",
  EXAM: "Examen semanal",
};

const BASE: Record<Exclude<PlanModule, "EXAM">, number> = {
  VOCABULARY: 10,
  LISTENING: 14,
  READING: 12,
  WRITING: 14,
  CONVERSATION: 22,
  PRONUNCIATION: 14,
  INTERVIEW: 14,
};

/** Qué módulos refuerzan cada habilidad del examen. */
const SKILL_MODULES: Record<Skill, Exclude<PlanModule, "EXAM">[]> = {
  grammar: ["WRITING", "CONVERSATION"],
  vocab: ["VOCABULARY", "READING"],
  listening: ["LISTENING", "CONVERSATION"],
  reading: ["READING"],
  writing: ["WRITING"],
};

const SKILL_NAME: Record<Skill, string> = { grammar: "gramática", vocab: "vocabulario", listening: "escucha", reading: "lectura", writing: "escritura" };

const MORNING: Exclude<PlanModule, "EXAM">[] = ["VOCABULARY", "LISTENING", "READING", "WRITING"];
const AFTERNOON: Exclude<PlanModule, "EXAM">[] = ["PRONUNCIATION", "CONVERSATION", "INTERVIEW"];
const EXAM_BLOCK = 30;
const MAX_BLOCK = 60;

const round5 = (n: number) => Math.max(10, Math.round(n / 5) * 5);

/**
 * Plan del día en bloques de mañana y tarde. Reparte la meta diaria por pesos;
 * las habilidades débiles del último examen y el error más frecuente reciben más tiempo.
 */
export function buildPlan(opts: { goalMinutes: number; weak: Skill[]; examDue: boolean; topError?: string | null }): PlanBlock[] {
  const weights = { ...BASE };
  const reasons: Partial<Record<PlanModule, string>> = {};
  for (const s of opts.weak) {
    for (const m of SKILL_MODULES[s]) {
      weights[m] *= 1.6;
      reasons[m] ??= `Refuerzo de ${SKILL_NAME[s]} (examen semanal)`;
    }
  }
  if (opts.topError === "PRONUNCIATION") {
    weights.PRONUNCIATION *= 1.4;
    reasons.PRONUNCIATION ??= "Refuerzo: es tu error más frecuente";
  } else if (opts.topError === "VOCABULARY") {
    weights.VOCABULARY *= 1.4;
    reasons.VOCABULARY ??= "Refuerzo: es tu error más frecuente";
  }

  const available = Math.max(30, opts.goalMinutes - (opts.examDue ? EXAM_BLOCK : 0));
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const minutes = Object.fromEntries(Object.entries(weights).map(([m, w]) => [m, round5((w / total) * available)])) as Record<Exclude<PlanModule, "EXAM">, number>;

  const blocks: PlanBlock[] = [];
  const push = (shift: PlanShift, module: PlanModule, min: number) => {
    const parts = Math.ceil(min / MAX_BLOCK);
    for (let p = 0; p < parts; p++) {
      const m = p < parts - 1 ? round5(min / parts) : min - round5(min / parts) * (parts - 1);
      blocks.push({ id: `${shift}-${module}-${p}`, shift, module, minutes: Math.max(5, m), reason: reasons[module] });
    }
  };
  if (opts.examDue) push("mañana", "EXAM", EXAM_BLOCK);
  // Vocabulario: la mayor parte en la mañana (calentamiento) y un repaso corto en la tarde.
  const vocabAm = Math.max(10, round5(minutes.VOCABULARY * 0.6));
  for (const m of MORNING) push("mañana", m, m === "VOCABULARY" ? vocabAm : minutes[m]);
  for (const m of AFTERNOON) push("tarde", m, minutes[m]);
  if (minutes.VOCABULARY - vocabAm >= 5) push("tarde", "VOCABULARY", minutes.VOCABULARY - vocabAm);
  return blocks;
}

export interface BlockProgress extends PlanBlock {
  done: number;
  complete: boolean;
}

/** Reparte los minutos estudiados hoy por módulo entre sus bloques, en orden. */
export function planProgress(blocks: PlanBlock[], minutesByModule: Partial<Record<PlanModule, number>>): BlockProgress[] {
  const left: Partial<Record<PlanModule, number>> = { ...minutesByModule };
  return blocks.map((b) => {
    const avail = left[b.module] ?? 0;
    const done = Math.min(b.minutes, avail);
    left[b.module] = avail - done;
    return { ...b, done, complete: done >= b.minutes };
  });
}

/** Próximo bloque pendiente: primero del turno actual, si no, el primero pendiente del día. */
export function nextBlock(progress: BlockProgress[], shift: string): BlockProgress | null {
  return progress.find((b) => !b.complete && b.shift === shift) ?? progress.find((b) => !b.complete) ?? null;
}
