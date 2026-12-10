import type { Skill } from "@/lib/exam/scoring";

export type PlanModule = "VOCABULARY" | "LISTENING" | "READING" | "WRITING" | "CONVERSATION" | "PRONUNCIATION" | "INTERVIEW" | "REVIEW" | "CHALLENGE" | "EXAM" | "LESSON";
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
  REVIEW: "/repaso",
  CHALLENGE: "/reto",
  EXAM: "/examen",
  LESSON: "/principiante",
};

export const MODULE_TITLE: Record<PlanModule, string> = {
  VOCABULARY: "Tarjetas de vocabulario",
  LISTENING: "Escucha: dictados",
  READING: "Lectura con glosario",
  WRITING: "Escritura: tickets y correos",
  CONVERSATION: "Llamadas de soporte",
  PRONUNCIATION: "Pronunciación",
  INTERVIEW: "Simulacro de entrevista",
  REVIEW: "Repaso de mis errores",
  CHALLENGE: "Reto rápido (calentamiento)",
  EXAM: "Examen semanal",
  LESSON: "Camino principiante",
};

type Weighted = Exclude<PlanModule, "EXAM" | "CHALLENGE" | "LESSON">;

const BASE: Record<Weighted, number> = {
  VOCABULARY: 10,
  LISTENING: 14,
  READING: 12,
  WRITING: 14,
  CONVERSATION: 22,
  PRONUNCIATION: 14,
  INTERVIEW: 14,
  REVIEW: 8,
};

/** Qué módulos refuerzan cada habilidad del examen. */
const SKILL_MODULES: Record<Skill, Weighted[]> = {
  grammar: ["WRITING", "CONVERSATION", "REVIEW"],
  vocab: ["VOCABULARY", "READING"],
  listening: ["LISTENING", "CONVERSATION"],
  reading: ["READING"],
  writing: ["WRITING"],
};

const SKILL_NAME: Record<Skill, string> = { grammar: "gramática", vocab: "vocabulario", listening: "escucha", reading: "lectura", writing: "escritura" };

const MORNING: Weighted[] = ["VOCABULARY", "LISTENING", "READING", "WRITING"];
const AFTERNOON: Weighted[] = ["PRONUNCIATION", "CONVERSATION", "REVIEW", "INTERVIEW"];
/** Calentamiento al empezar cada turno. */
const WARMUP = 5;
const EXAM_BLOCK = 30;
/** Bloques cortos (máx. 20 min) que se alternan entre módulos: más variedad, menos cansancio. */
const MAX_BLOCK = 20;

/**
 * Plan del día en bloques de mañana y tarde. Reparte la meta diaria por pesos;
 * las habilidades débiles del último examen y el error más frecuente reciben más tiempo.
 */
export type PlanMode = "adult" | "youth" | "path";

/** Reparte `min` (múltiplo de 5) en bloques de 5 a 20 minutos que suman exactamente `min`. */
function chunks(min: number): number[] {
  if (min < 5) return [];
  const parts = Math.ceil(min / MAX_BLOCK);
  const base = Math.floor(min / parts / 5) * 5;
  let extra = (min - base * parts) / 5;
  return Array.from({ length: parts }, () => (extra-- > 0 ? base + 5 : base));
}

/** Camino de principiante: solo lecciones (unos 2/3) y tarjetas, en las dos mitades del día y sin pasar la meta. */
function pathPlan(goalMinutes: number): PlanBlock[] {
  const total = Math.max(10, Math.floor(goalMinutes / 5) * 5);
  const lesson = Math.min(total - 5, Math.max(5, Math.round((total * 2) / 3 / 5) * 5));
  const vocab = total - lesson;
  const lessonAm = Math.ceil(lesson / 2 / 5) * 5;
  const vocabAm = vocab >= 10 ? Math.ceil(vocab / 2 / 5) * 5 : vocab;
  const mk = (shift: PlanShift, module: PlanModule, min: number): PlanBlock[] =>
    chunks(min).map((m, i) => ({ id: `${shift}-${module}-${i}`, shift, module, minutes: m }));
  const interleave = (a: PlanBlock[], b: PlanBlock[]) => {
    const out: PlanBlock[] = [];
    for (let k = 0; k < Math.max(a.length, b.length); k++) out.push(...[a[k], b[k]].filter((x): x is PlanBlock => !!x));
    return out;
  };
  return [
    ...interleave(mk("mañana", "LESSON", lessonAm), mk("mañana", "VOCABULARY", vocabAm)),
    ...interleave(mk("tarde", "LESSON", lesson - lessonAm), mk("tarde", "VOCABULARY", vocab - vocabAm)),
  ];
}

export function buildPlan(opts: { goalMinutes: number; weak: Skill[]; examDue: boolean; topError?: string | null; mode?: PlanMode }): PlanBlock[] {
  const mode = opts.mode ?? "adult";
  if (mode === "path") return pathPlan(opts.goalMinutes);
  const youth = mode === "youth";
  const weights: Record<Weighted, number> = { ...BASE };
  if (youth) weights.INTERVIEW = 0;
  const reasons: Partial<Record<PlanModule, string>> = {};
  for (const s of opts.weak) {
    for (const m of SKILL_MODULES[s]) {
      weights[m] *= 1.6;
      reasons[m] ??= `Refuerzo de ${SKILL_NAME[s]} (examen semanal)`;
    }
  }
  if (opts.topError && opts.topError !== "PRONUNCIATION" && opts.topError !== "VOCABULARY") {
    weights.REVIEW *= 1.5;
    reasons.REVIEW ??= "Refuerzo: corrige tu error más frecuente";
  }
  if (opts.topError === "PRONUNCIATION") {
    weights.PRONUNCIATION *= 1.4;
    reasons.PRONUNCIATION ??= "Refuerzo: es tu error más frecuente";
  } else if (opts.topError === "VOCABULARY") {
    weights.VOCABULARY *= 1.4;
    reasons.VOCABULARY ??= "Refuerzo: es tu error más frecuente";
  }

  // Jóvenes: el examen solo entra si la meta deja tiempo para lo demás.
  const withExam = opts.examDue && (!youth || opts.goalMinutes >= EXAM_BLOCK + 2 * WARMUP + 30);
  const available = youth
    ? Math.max(0, opts.goalMinutes - (withExam ? EXAM_BLOCK : 0) - 2 * WARMUP)
    : Math.max(30, opts.goalMinutes - (opts.examDue ? EXAM_BLOCK : 0) - 2 * WARMUP);
  const round5 = (n: number) => Math.max(youth ? 5 : 10, Math.round(n / 5) * 5);
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const minutes = Object.fromEntries(Object.entries(weights).map(([m, w]) => [m, w === 0 ? 0 : round5((w / total) * available)])) as Record<Weighted, number>;

  const split = (shift: PlanShift, module: PlanModule, min: number): PlanBlock[] => {
    const parts = Math.ceil(min / MAX_BLOCK);
    return Array.from({ length: parts }, (_, p) => {
      const m = p < parts - 1 ? round5(min / parts) : min - round5(min / parts) * (parts - 1);
      return { id: `${shift}-${module}-${p}`, shift, module, minutes: Math.max(5, m), reason: reasons[module] };
    });
  };
  /** Alterna los módulos del turno: un bloque de cada uno, luego la segunda parte de cada uno… */
  const interleave = (groups: PlanBlock[][]): PlanBlock[] => {
    const out: PlanBlock[] = [];
    for (let k = 0; groups.some((g) => g[k]); k++) for (const g of groups) if (g[k]) out.push(g[k]);
    return out;
  };
  // Vocabulario: la mayor parte en la mañana y un repaso corto en la tarde.
  const vocabAm = Math.max(youth ? 5 : 10, round5(minutes.VOCABULARY * 0.6));
  const morning = MORNING.map((m) => split("mañana", m, m === "VOCABULARY" ? vocabAm : minutes[m]));
  const afternoon = AFTERNOON.filter((m) => minutes[m] > 0).map((m) => split("tarde", m, minutes[m]));
  if (minutes.VOCABULARY - vocabAm >= 5) afternoon.push(split("tarde", "VOCABULARY", minutes.VOCABULARY - vocabAm));
  const blocks: PlanBlock[] = [
    ...(withExam ? [{ id: "mañana-EXAM-0", shift: "mañana" as const, module: "EXAM" as const, minutes: EXAM_BLOCK }] : []),
    ...split("mañana", "CHALLENGE", WARMUP),
    ...interleave(morning),
    ...split("tarde", "CHALLENGE", WARMUP),
    ...interleave(afternoon),
  ];
  return youth ? trimToGoal(blocks, opts.goalMinutes, weights) : blocks;
}

/** Jóvenes: nunca pasa de la meta. Baja los bloques largos y, si hace falta, quita los de menor peso (nunca el examen ni el calentamiento). */
function trimToGoal(blocks: PlanBlock[], goal: number, weights: Record<Weighted, number>): PlanBlock[] {
  const out = blocks.map((b) => ({ ...b }));
  const total = () => out.reduce((a, b) => a + b.minutes, 0);
  const fixed = (b: PlanBlock) => b.module === "EXAM" || b.module === "CHALLENGE";
  while (total() > goal) {
    const big = out.filter((b) => !fixed(b) && b.minutes > 5).sort((a, b) => b.minutes - a.minutes)[0];
    if (big) { big.minutes -= 5; continue; }
    const cand = out.filter((b) => !fixed(b));
    if (!cand.length) break;
    const drop = cand.reduce((lo, b) => (weights[b.module as Weighted] <= weights[lo.module as Weighted] ? b : lo));
    out.splice(out.indexOf(drop), 1);
  }
  return out;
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
