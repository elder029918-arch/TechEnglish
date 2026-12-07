/** XP: puntos de experiencia que se ganan con cada ejercicio bien resuelto. */

export interface XpAttempt {
  module: string;
  correct: boolean;
  attemptNo: number;
  score: number | null;
}

/** Acertar a la primera vale 10; después de un regaño, 5. El reto rápido da según sus puntos (máx. 60). */
export function xpForAttempt(a: XpAttempt): number {
  if (a.module === "CHALLENGE") return Math.min(60, Math.round((a.score ?? 0) / 5));
  if (!a.correct) return 0;
  return a.attemptNo === 1 ? 10 : 5;
}

/** Tarjetas: «Fácil/Bien» 10, «Difícil» 5, fallada 0. */
export function xpForReview(quality: number): number {
  return quality >= 4 ? 10 : quality === 3 ? 5 : 0;
}

/** Meta diaria de XP según los minutos de estudio que te propusiste (entre 50 y 300). */
export function dailyXpGoal(dailyGoalMinutes: number): number {
  return Math.min(300, Math.max(50, Math.round((dailyGoalMinutes * 0.5) / 10) * 10));
}
