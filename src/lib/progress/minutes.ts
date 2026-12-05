import { localDayKey } from "./streak";

export interface SessionLike {
  startedAt: Date;
  minutes: number;
}

/** Agrupa minutos estudiados por día local. Ignora valores no válidos. */
export function minutesByDay(sessions: SessionLike[], timeZone: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sessions) {
    if (!Number.isFinite(s.minutes) || s.minutes <= 0) continue;
    const key = localDayKey(s.startedAt, timeZone);
    out[key] = (out[key] ?? 0) + s.minutes;
  }
  return out;
}

/** Suma los minutos de los días con clave >= `fromDayKey`. */
export function sumMinutesSince(byDay: Record<string, number>, fromDayKey: string): number {
  return Object.entries(byDay)
    .filter(([day]) => day >= fromDayKey)
    .reduce((acc, [, m]) => acc + m, 0);
}
