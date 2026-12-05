export type Shift = "mañana" | "tarde" | "noche";

/** Turno según la hora local: mañana 5–12, tarde 12–19, noche el resto. */
export function currentShift(now: Date, timeZone: string): Shift {
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", hourCycle: "h23" }).format(now));
  if (hour >= 5 && hour < 12) return "mañana";
  if (hour >= 12 && hour < 19) return "tarde";
  return "noche";
}

export function formatMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
