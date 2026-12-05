/** Clave de día local `YYYY-MM-DD` para una fecha en una zona horaria IANA. */
export function localDayKey(date: Date, timeZone: string): string {
  // en-CA formatea como YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Suma `delta` días a una clave `YYYY-MM-DD` (aritmética en UTC, sin efecto de horario de verano). */
export function addDays(dayKey: string, delta: number): string {
  const d = new Date(`${dayKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/**
 * Racha de días consecutivos con estudio. Se mantiene viva si el último día
 * estudiado es hoy o ayer (todavía puedes estudiar hoy).
 */
export function computeStreak(dayKeys: string[], todayKey: string): number {
  const days = new Set(dayKeys);
  let cursor = days.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
