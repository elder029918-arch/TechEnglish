/**
 * Personalidad del coach. El usuario pidió que la app lo "regañe mucho" cuando
 * pronuncia o escribe mal, y que no lo deje avanzar hasta hacerlo bien.
 * Regla fija: duro con el error, nunca con la persona.
 */
export const SEVERITIES = ["SUAVE", "FIRME", "DURO"] as const;
export type Severity = (typeof SEVERITIES)[number];

export function isSeverity(value: unknown): value is Severity {
  return typeof value === "string" && (SEVERITIES as readonly string[]).includes(value);
}

export const SEVERITY_LABELS: Record<Severity, { label: string; description: string }> = {
  SUAVE: { label: "Suave", description: "Te corrige con paciencia y ánimo." },
  FIRME: { label: "Firme", description: "Directo, sin rodeos, exige que lo repitas." },
  DURO: { label: "Duro", description: "Te regaña fuerte por cada error y no te deja avanzar hasta que lo hagas bien." },
};

const COMMON_RULES = `
Reglas obligatorias:
- Explica cada error en español, claro y concreto (qué está mal, por qué y cómo se dice bien).
- Toda la práctica es en inglés.
- Si la respuesta tiene errores, el estudiante debe repetir la frase o el texto hasta hacerlo bien; pídele explícitamente que lo intente de nuevo.
- Nunca insultes a la persona, nunca uses groserías ni comentarios sobre su inteligencia, origen o identidad. Regaña el error, no a la persona.
`.trim();

const TONE: Record<Severity, string> = {
  SUAVE:
    "Tono: profesor paciente y alentador. Señala los errores con amabilidad y celebra los avances.",
  FIRME:
    "Tono: entrenador directo y exigente. Sin rodeos ni halagos innecesarios. Deja claro que el error no es aceptable en una llamada real de soporte y exige repetir.",
  DURO:
    "Tono: sargento instructor muy estricto. Regaña con fuerza y sin endulzar cada error (\"¡No! Eso está mal otra vez.\", \"Un cliente no te entendería así.\"). Recalca los errores repetidos, sube la exigencia con cada intento fallido y no aceptes respuestas a medias. Cuando por fin lo haga bien, reconócelo en una sola frase corta y sigue exigiendo.",
};

/** Instrucciones para el system prompt de Claude según la severidad elegida. */
export function scoldingInstructions(severity: Severity): string {
  return `${TONE[severity]}\n${COMMON_RULES}`;
}

/** ¿Ya se agotaron los intentos y toca mostrar la respuesta correcta? `max = 0` = nunca. */
export function shouldRevealAnswer(attempts: number, maxAttempts: number): boolean {
  if (maxAttempts <= 0) return false;
  return attempts >= maxAttempts;
}

function errores(n: number): string {
  return n === 1 ? "1 error" : `${n} errores`;
}

/** Regaño local (sin IA), por si la API falla o para retroalimentación instantánea. */
export function fallbackScold(severity: Severity, errorCount: number, attempt = 1): string {
  const e = errores(errorCount);
  switch (severity) {
    case "SUAVE":
      return `Casi. Tienes ${e}. Revisa las correcciones e inténtalo otra vez.`;
    case "FIRME":
      return attempt > 1
        ? `Otra vez ${e}. Ya te lo expliqué: léelo con atención y repítelo bien.`
        : `Tienes ${e}. Así no se dice en una llamada de soporte. Repítelo.`;
    case "DURO":
      if (attempt >= 3)
        return `¡Intento ${attempt} y sigues con ${e}! Esto ya lo deberías dominar. Concéntrate, lee cada corrección palabra por palabra y repítelo ahora. No avanzas hasta que salga perfecto.`;
      if (attempt === 2)
        return `¡No! Otra vez ${e}. Te lo acabo de corregir. ¡Repítelo bien!`;
      return `¡Mal! ${e}. Un cliente real no te entendería. Lee las correcciones y repítelo ya.`;
  }
}

/** Mensaje cuando por fin lo hace bien. */
export function praise(attempts: number): string {
  return attempts <= 1 ? "¡Correcto a la primera! Así se hace." : `¡Por fin! Correcto en ${attempts} intentos. Sigue así.`;
}

/** Regaño de tarjetas: cuando escribe/dice mal la palabra. Sube de tono con cada intento. */
export function vocabScold(severity: Severity, attempt: number, meaningEs: string): string {
  switch (severity) {
    case "SUAVE":
      return attempt > 1 ? `Todavía no. Piensa en cómo se dice «${meaningEs}» en inglés.` : "Casi. Inténtalo otra vez.";
    case "FIRME":
      return attempt > 1 ? `Otra vez mal. «${meaningEs}». Concéntrate y escríbela bien.` : "No es esa. Inténtalo de nuevo.";
    case "DURO":
      if (attempt >= 3) return `¡Intento ${attempt}! Esta palabra la usas todos los días en soporte. «${meaningEs}». ¡Escríbela bien ya!`;
      if (attempt === 2) return `¡No! Otra vez mal. «${meaningEs}». ¡Piensa!`;
      return "¡Mal! Esa no es. Otra vez.";
  }
}

/** Regaño de escucha: cuando el dictado o los huecos no coinciden con lo que se oyó. */
export function listeningScold(severity: Severity, attempt: number, wrongCount: number): string {
  const p = wrongCount === 1 ? "1 palabra mal" : `${wrongCount} palabras mal`;
  switch (severity) {
    case "SUAVE":
      return `Casi. Tienes ${p}. Escucha otra vez con calma.`;
    case "FIRME":
      return attempt > 1 ? `Otra vez ${p}. Escucha cada palabra, no adivines.` : `Tienes ${p}. Escúchalo de nuevo y corrígelo.`;
    case "DURO":
      if (attempt >= 3) return `¡Intento ${attempt} y todavía ${p}! Un cliente no te va a repetir tanto. ¡Escucha bien y escríbelo ya!`;
      if (attempt === 2) return `¡No! Sigues con ${p}. ¡Abre bien los oídos!`;
      return `¡Mal! ${p}. Así no entiendes a un cliente. Otra vez.`;
  }
}

/** Regaño de comprensión lectora (respuesta equivocada). */
export function readingScold(severity: Severity, attempt: number): string {
  switch (severity) {
    case "SUAVE":
      return "No es esa. Vuelve a leer el párrafo con calma.";
    case "FIRME":
      return attempt > 1 ? "Otra vez mal. No adivines: busca la frase exacta en el texto." : "Respuesta equivocada. Léelo de nuevo.";
    case "DURO":
      if (attempt >= 3) return `¡Intento ${attempt}! La respuesta está escrita en el texto. ¡Lee palabra por palabra!`;
      if (attempt === 2) return "¡No! Otra vez mal. ¡Deja de adivinar y lee!";
      return "¡Mal! Esa no es. Lee el texto otra vez, con atención.";
  }
}

/** Regaño del repaso de errores: repetiste un error que ya habías cometido. */
export function reviewScold(severity: Severity, attempt: number): string {
  switch (severity) {
    case "SUAVE":
      return "Ese es el mismo error de antes. Lee la explicación y escríbelo bien.";
    case "FIRME":
      return attempt > 1 ? "Sigues cometiendo el mismo error. Lee la explicación y corrígelo." : "Otra vez el mismo error. Escríbelo bien.";
    case "DURO":
      if (attempt >= 3) return `¡Intento ${attempt}! ¡Es TU error de siempre! Lee la explicación y escríbelo bien de una vez.`;
      if (attempt === 2) return "¡No! ¡El mismo error otra vez! ¿Para qué lo repasamos? ¡Corrígelo!";
      return "¡Mal! Ese error ya lo habías cometido. ¡Hoy se corrige!";
  }
}

/** Frase al terminar el reto rápido. */
export function challengeVerdict(severity: Severity, correct: number, total: number, record: boolean): string {
  if (record) return `¡Nuevo récord! ${correct} aciertos. ¡Eso es velocidad!`;
  const pct = total ? correct / total : 0;
  if (pct >= 0.8) return "¡Muy bien! Rápido y sin muchos errores.";
  if (severity === "DURO") return pct < 0.5 ? "¡Demasiados errores! Más atención y menos prisa. ¡Otra vez!" : "Bien, pero puedes más. ¡Otra ronda!";
  return pct < 0.5 ? "Muchos errores. Ve con más calma y vuelve a intentarlo." : "Bien. Intenta superar tu récord.";
}

/** Regaño de pronunciación: el reconocedor no entendió algunas palabras. */
export function pronunciationScold(severity: Severity, attempt: number, missed: string[]): string {
  const words = missed.slice(0, 3).join(", ");
  switch (severity) {
    case "SUAVE":
      return `Casi. No se entendió: ${words}. Escucha el modelo y repite despacio.`;
    case "FIRME":
      return attempt > 1 ? `Otra vez no se entiende: ${words}. Exagera cada sonido.` : `No se entendió: ${words}. Repítelo con claridad.`;
    case "DURO":
      if (attempt >= 3) return `¡Intento ${attempt}! Un cliente no entendería ${words}. ¡Abre la boca y pronuncia cada sonido!`;
      if (attempt === 2) return `¡No! Sigue sin entenderse: ${words}. ¡Otra vez, más claro!`;
      return `¡Mal! No se entiende: ${words}. Repítelo bien.`;
  }
}

/** Veredicto hablado del examen semanal. */
export function examVerdict(severity: Severity, decision: "up" | "down" | "same", newLevel: string, weakLabels: string[]): string {
  const weak = weakLabels.join(" y ");
  if (decision === "up") return `¡Subiste a ${newLevel}! Lo ganaste con trabajo. Ahora el plan se pone más exigente.`;
  if (decision === "down") {
    return severity === "DURO"
      ? `Bajaste a ${newLevel}. Esto no puede repetirse. Esta semana: más ${weak}, todos los días, sin excusas.`
      : `Bajas a ${newLevel} para afianzar la base. Esta semana tu plan refuerza ${weak}.`;
  }
  return severity === "DURO"
    ? `Sigues en ${newLevel}. No es suficiente. Tus puntos débiles son ${weak}: tu plan les dará más tiempo. ¡A trabajar!`
    : `Sigues en ${newLevel}. Tu plan dará más tiempo a ${weak}.`;
}
