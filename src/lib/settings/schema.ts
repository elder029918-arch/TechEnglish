import { z } from "zod";
import { SEVERITIES } from "@/lib/coach/persona";
import { FOCUSES } from "@/lib/focus";

export { LEVELS } from "@/lib/levels";
import { LEVELS } from "@/lib/levels";
export type Level = (typeof LEVELS)[number];

function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const settingsSchema = z.object({
  severity: z.enum(SEVERITIES, { message: "Elige una severidad válida (Suave, Firme o Duro)." }),
  maxAttempts: z.coerce.number().int().min(0, "Mínimo 0.").max(10, "Máximo 10 intentos."),
  timeZone: z.string().refine(isValidTimeZone, "Zona horaria no válida."),
  level: z.enum(LEVELS, { message: "Nivel no válido." }),
  dailyGoalMinutes: z.coerce.number().int().min(30, "Mínimo 30 minutos.").max(720, "Máximo 720 minutos."),
  focus: z.enum(FOCUSES, { message: "Elige un enfoque válido." }).default("MIXED"),
  // Edad (opcional): vacía = no se cambia.
  age: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().int().min(6, "La edad mínima es 6.").max(99, "La edad máxima es 99.").optional()),
  // Casilla del formulario: llega "on" si está marcada y no llega si no.
  easyMode: z.preprocess((v) => v === true || v === "on" || v === "true", z.boolean()).default(false),
});

export type Settings = z.infer<typeof settingsSchema>;

export type ParseResult =
  | { success: true; data: Settings }
  | { success: false; errors: Partial<Record<keyof Settings, string>> };

export function parseSettings(input: Record<string, unknown>): ParseResult {
  const r = settingsSchema.safeParse(input);
  if (r.success) return { success: true, data: r.data };
  const errors: Partial<Record<keyof Settings, string>> = {};
  for (const issue of r.error.issues) {
    const key = issue.path[0] as keyof Settings;
    errors[key] ??= issue.message;
  }
  return { success: false, errors };
}
