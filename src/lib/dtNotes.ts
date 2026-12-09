/** Notas a mano del DT para el inicio. Se elige una por día (sin azar: igual en servidor y cliente). */
const NOTES = [
  "Hoy nada de excusas, ¡a ganar!",
  "Se gana en el entrenamiento, no en el partido.",
  "Un error corregido vale más que diez evitados.",
  "Repite hasta que salga bien. Así se juega.",
  "Sin miedo a equivocarte: para eso estoy yo.",
  "Concentración. Partido a partido.",
  "Los campeones también repiten la jugada.",
];

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Nota del día; con la racha en peligro o la meta cumplida, la nota cambia a propósito. */
export function dtNote(dayKey: string, ctx: { atRisk?: boolean; goalDone?: boolean } = {}): string {
  if (ctx.atRisk) return "¡Esa racha no se pierde hoy! Un reto rápido y listo.";
  if (ctx.goalDone) return "Meta cumplida. Bien jugado, ¡pero hay más cancha!";
  return NOTES[hash(dayKey) % NOTES.length];
}
