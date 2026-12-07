import { inFocus, type Focus, type Topic } from "@/lib/focus";
import { levelIndex, type Level } from "@/lib/levels";

export type QuestionKind = "Presentación" | "Experiencia" | "Técnica" | "Situación" | "Cierre";

export interface InterviewQuestion {
  id: string;
  kind: QuestionKind;
  /** Nivel mínimo recomendado. */
  minLevel: Level;
  question: string;
  /** Pista en español: qué espera escuchar el entrevistador. */
  tip: string;
  /** Sin tema = soporte TI. */
  topic?: Topic;
}

const IT_QUESTIONS: InterviewQuestion[] = [
  { id: "i-intro-1", kind: "Presentación", minLevel: "A1", question: "Tell me about yourself.", tip: "Nombre, profesión (ingeniero de sistemas), años de experiencia y qué haces en soporte. 3-4 frases." },
  { id: "i-intro-2", kind: "Presentación", minLevel: "A2", question: "Why do you want to work in IT support?", tip: "Te gusta ayudar a las personas y resolver problemas técnicos; da un ejemplo corto." },
  { id: "i-exp-1", kind: "Experiencia", minLevel: "A1", question: "What do you do in your current job?", tip: "Describe tus tareas diarias: tickets, usuarios, contraseñas, impresoras, redes." },
  { id: "i-exp-2", kind: "Experiencia", minLevel: "A2", question: "What operating systems and tools have you worked with?", tip: "Windows, Linux, Office 365, Active Directory, herramientas de tickets… di qué hacías con cada uno." },
  { id: "i-exp-3", kind: "Experiencia", minLevel: "B1", question: "Tell me about a difficult problem you solved for a user.", tip: "Usa STAR: Situación, Tarea, Acción (qué hiciste tú) y Resultado." },
  { id: "i-exp-4", kind: "Experiencia", minLevel: "B2", question: "Describe a time you had to deal with an angry customer. What did you do?", tip: "STAR. Muestra empatía, calma, cómo resolviste y qué aprendiste." },
  { id: "i-tech-1", kind: "Técnica", minLevel: "A2", question: "A user says their computer is very slow. What do you check first?", tip: "Pasos en orden: reinicio, procesos/CPU/memoria, disco, actualizaciones, malware." },
  { id: "i-tech-2", kind: "Técnica", minLevel: "A2", question: "A user can't connect to the Wi-Fi. How do you help them?", tip: "Preguntas claras al usuario y pasos: Wi-Fi activado, red correcta, contraseña, reiniciar, olvidar red." },
  { id: "i-tech-3", kind: "Técnica", minLevel: "B1", question: "How would you troubleshoot a user who can't access a shared folder?", tip: "Permisos, grupo en Active Directory, red/VPN, ruta correcta, credenciales." },
  { id: "i-tech-4", kind: "Técnica", minLevel: "B2", question: "What is the difference between an incident and a problem in ITIL?", tip: "Incidente = interrupción puntual que se restaura rápido; problema = causa raíz de uno o varios incidentes." },
  { id: "i-tech-5", kind: "Técnica", minLevel: "C1", question: "How would you handle a suspected phishing compromise of a user's account?", tip: "Contener (reset de contraseña, cerrar sesiones, MFA), investigar registros, avisar a seguridad, educar al usuario." },
  { id: "i-sit-1", kind: "Situación", minLevel: "B1", question: "You have five tickets open and a manager calls with an urgent problem. What do you do?", tip: "Priorización por impacto y urgencia, comunicar tiempos, escalar si hace falta." },
  { id: "i-sit-2", kind: "Situación", minLevel: "B1", question: "How do you explain a technical issue to a user who is not technical?", tip: "Lenguaje simple, analogías, verificar que entendió, sin culpar." },
  { id: "i-sit-3", kind: "Situación", minLevel: "B2", question: "What would you do if you didn't know the answer to a user's question?", tip: "Honestidad, investigar en la base de conocimiento, escalar, dar seguimiento con tiempo concreto." },
  { id: "i-close-1", kind: "Cierre", minLevel: "A1", question: "Why should we hire you?", tip: "Experiencia técnica + bilingüe español/inglés + actitud de servicio. Termina con seguridad." },
  { id: "i-close-2", kind: "Cierre", minLevel: "B1", question: "Where do you see yourself in five years?", tip: "Crecer en TI (redes, nube, ciberseguridad), certificaciones, liderar un equipo de soporte." },
];

const g = (q: Omit<InterviewQuestion, "topic">): InterviewQuestion => ({ ...q, topic: "general" });

/** Entrevista de trabajo para cualquier puesto (inglés general). */
const GENERAL_QUESTIONS: InterviewQuestion[] = [
  g({ id: "g-intro-1", kind: "Presentación", minLevel: "A1", question: "Can you introduce yourself?", tip: "Nombre, de dónde eres, qué estudiaste y a qué te dedicas. 3-4 frases sencillas." }),
  g({ id: "g-intro-2", kind: "Presentación", minLevel: "A2", question: "What are your strengths and weaknesses?", tip: "Dos fortalezas con un ejemplo y una debilidad real que estás mejorando (sin decir «soy perfeccionista»)." }),
  g({ id: "g-exp-1", kind: "Experiencia", minLevel: "A1", question: "What do you like to do in your free time?", tip: "Pasatiempos con detalles: con quién, cuándo, por qué te gustan. Usa presente simple." }),
  g({ id: "g-exp-2", kind: "Experiencia", minLevel: "A2", question: "Tell me about your education.", tip: "Qué estudiaste, dónde, cuándo terminaste (pasado simple) y qué cursos haces ahora." }),
  g({ id: "g-exp-3", kind: "Experiencia", minLevel: "B1", question: "Tell me about a time you worked in a team.", tip: "STAR: el equipo y el objetivo, tu papel, qué hiciste tú y el resultado." }),
  g({ id: "g-exp-4", kind: "Experiencia", minLevel: "B2", question: "Describe a mistake you made and what you learned from it.", tip: "Un error real, cómo lo corregiste y qué haces distinto ahora. Muestra responsabilidad." }),
  g({ id: "g-sit-1", kind: "Situación", minLevel: "A2", question: "How do you organize your day?", tip: "Rutina en orden con conectores: first, then, after that, finally. Menciona listas o prioridades." }),
  g({ id: "g-sit-2", kind: "Situación", minLevel: "B1", question: "How do you handle stress and pressure?", tip: "Estrategias concretas (priorizar, pausas, pedir ayuda) y un ejemplo breve." }),
  g({ id: "g-sit-3", kind: "Situación", minLevel: "B2", question: "What would you do if you disagreed with your boss?", tip: "Hablar en privado, con respeto y datos; escuchar su punto de vista; aceptar la decisión final." }),
  g({ id: "g-sit-4", kind: "Situación", minLevel: "C1", question: "How do you adapt when there are big changes at work?", tip: "Actitud positiva, aprender rápido, un ejemplo real de cambio y cómo ayudaste a otros a adaptarse." }),
  g({ id: "g-close-1", kind: "Cierre", minLevel: "A1", question: "Do you have any questions for us?", tip: "Siempre di que sí: pregunta por el equipo, el día típico o los siguientes pasos del proceso." }),
  g({ id: "g-close-2", kind: "Cierre", minLevel: "B2", question: "What are your salary expectations?", tip: "Da un rango razonable, muestra que investigaste el mercado y que eres flexible." }),
];

export const QUESTIONS: InterviewQuestion[] = [...IT_QUESTIONS, ...GENERAL_QUESTIONS];

export function questionById(id: string): InterviewQuestion | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

/** Mínimo de palabras de la respuesta según el nivel. */
export function minWordsFor(level: Level): number {
  return [10, 15, 25, 35, 45][levelIndex(level)];
}

/** Entrevista corta: 5 preguntas, una de cada tipo. */
const PLAN: QuestionKind[] = ["Presentación", "Experiencia", "Técnica", "Situación", "Cierre"];

/**
 * Preguntas de la sesión: una de cada tipo en orden de entrevista real, adecuadas al nivel
 * (hasta un nivel por encima), priorizando las que aún no ha respondido bien y las más cercanas a su nivel.
 */
export function pickInterview(level: Level, answered: Set<string>, bank: InterviewQuestion[] = QUESTIONS, focus: Focus = "IT"): InterviewQuestion[] {
  const max = levelIndex(level) + 1;
  const pool = bank.filter((q) => levelIndex(q.minLevel) <= max && inFocus(q.topic, focus));
  const used = new Set<string>();
  const out: InterviewQuestion[] = [];
  for (const kind of PLAN) {
    // En inglés general no hay preguntas técnicas: ese hueco lo llena una de situación.
    const want = kind === "Técnica" && focus === "GENERAL" ? "Situación" : kind;
    const candidates = pool
      .filter((q) => q.kind === want && !used.has(q.id))
      .sort(
        (a, b) =>
          Number(answered.has(a.id)) - Number(answered.has(b.id)) ||
          // Las más cercanas a su nivel primero.
          Math.abs(levelIndex(a.minLevel) - (max - 1)) - Math.abs(levelIndex(b.minLevel) - (max - 1)),
      );
    const q = candidates[0];
    if (!q) continue;
    used.add(q.id);
    out.push(q);
  }
  return out;
}
