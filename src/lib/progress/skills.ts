import { levelIndex, LEVELS, type Level } from "@/lib/levels";

/** Habilidades que se miden por separado. */
export const SKILL_KEYS = ["listening", "speaking", "reading", "writing", "vocab", "grammar"] as const;
export type SkillKey = (typeof SKILL_KEYS)[number];

export const SKILL_INFO: Record<SkillKey, { label: string; emoji: string }> = {
  listening: { label: "Escucha", emoji: "🎧" },
  speaking: { label: "Habla", emoji: "🗣️" },
  reading: { label: "Lectura", emoji: "📖" },
  writing: { label: "Escritura", emoji: "✍️" },
  vocab: { label: "Vocabulario", emoji: "🧠" },
  grammar: { label: "Gramática", emoji: "🧩" },
};

/** Qué módulos alimentan cada habilidad (precisión a la primera). */
export const SKILL_MODULES: Record<SkillKey, string[]> = {
  listening: ["LISTENING"],
  speaking: ["PRONUNCIATION", "CONVERSATION", "INTERVIEW"],
  reading: ["READING"],
  writing: ["WRITING"],
  vocab: ["VOCABULARY"],
  grammar: ["REVIEW"],
};

export interface SkillSignals {
  /** Aciertos a la primera en los últimos 30 días. */
  ok: number;
  total: number;
  /** Puntaje de esa habilidad en el último examen semanal (0-100), si lo hay. */
  exam?: number;
}

export interface SkillLevel {
  key: SkillKey;
  label: string;
  emoji: string;
  level: Level;
  /** 0-100, o null si aún no hay datos. */
  score: number | null;
  trend: "up" | "down" | "same" | "none";
}

/** Mínimo de ejercicios para opinar sobre una habilidad. */
export const MIN_SAMPLES = 5;

/**
 * Nivel estimado por habilidad: parte de tu nivel general y sube uno si dominas esa
 * habilidad (≥ 85 %) o baja uno si te cuesta (< 45 %). Mezcla precisión reciente y último examen.
 */
export function skillLevels(base: Level, signals: Partial<Record<SkillKey, SkillSignals>>): SkillLevel[] {
  return SKILL_KEYS.map((key) => {
    const s = signals[key];
    const parts: number[] = [];
    if (s && s.total >= MIN_SAMPLES) parts.push((s.ok / s.total) * 100);
    if (s?.exam !== undefined) parts.push(s.exam);
    const score = parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : null;
    const delta = score === null ? 0 : score >= 85 ? 1 : score < 45 ? -1 : 0;
    const level = LEVELS[Math.min(LEVELS.length - 1, Math.max(0, levelIndex(base) + delta))];
    const trend = score === null ? "none" : delta > 0 ? "up" : delta < 0 ? "down" : "same";
    return { key, ...SKILL_INFO[key], level, score, trend };
  });
}
