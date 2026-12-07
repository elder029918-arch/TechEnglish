import type { Level } from "@/lib/levels";
import { inFocus, type Focus, type Topic } from "@/lib/focus";
import { GENERAL_DECK } from "./deckGeneral";

/** Mazo base de vocabulario de soporte de TI. El ejemplo SIEMPRE contiene el término tal cual. */
export interface DeckEntry {
  term: string;
  meaningEs: string;
  example: string;
  level: Level;
  category: string;
  topic?: Topic;
}

const e = (level: Level, category: string, term: string, meaningEs: string, example: string): DeckEntry => ({ level, category, term, meaningEs, example });

const IT_DECK: DeckEntry[] = [
  // A1
  e("A1", "Equipos", "keyboard", "teclado", "Some keys on my keyboard don't work."),
  e("A1", "Equipos", "screen", "pantalla", "My screen is black."),
  e("A1", "Equipos", "mouse", "ratón (mouse)", "The mouse is not moving."),
  e("A1", "Equipos", "printer", "impresora", "The printer is out of paper."),
  e("A1", "Equipos", "laptop", "portátil", "I need a charger for my laptop."),
  e("A1", "Equipos", "charger", "cargador", "Is the charger connected?"),
  e("A1", "Cuentas", "password", "contraseña", "Please type your password again."),
  e("A1", "Cuentas", "username", "nombre de usuario", "What is your username?"),
  e("A1", "Básico", "email", "correo electrónico", "I can't open my email."),
  e("A1", "Básico", "slow", "lento", "My computer is very slow today."),
  e("A1", "Básico", "turn on", "encender", "Please turn on the computer."),
  e("A1", "Básico", "turn off", "apagar", "Turn off the printer and wait ten seconds."),
  e("A1", "Básico", "button", "botón", "Press the power button."),
  e("A1", "Red", "internet", "internet", "The internet is not working in my office."),
  e("A1", "Básico", "help desk", "mesa de ayuda", "Please call the help desk."),
  // A2
  e("A2", "Cuentas", "log in", "iniciar sesión", "I can't log in to the system."),
  e("A2", "Cuentas", "locked", "bloqueado", "Your account is locked after five attempts."),
  e("A2", "Software", "update", "actualización / actualizar", "Please install the update tonight."),
  e("A2", "Software", "download", "descargar", "You can download the file from the portal."),
  e("A2", "Software", "install", "instalar", "I will install the program for you."),
  e("A2", "Básico", "restart", "reiniciar", "Please restart your computer."),
  e("A2", "Red", "Wi-Fi", "red wifi", "Are you connected to the office Wi-Fi?"),
  e("A2", "Red", "network", "red", "The network is down on the second floor."),
  e("A2", "Software", "error message", "mensaje de error", "What does the error message say?"),
  e("A2", "Software", "attachment", "archivo adjunto", "I can't open the attachment."),
  e("A2", "Soporte", "ticket", "ticket / caso", "I will open a ticket for this problem."),
  e("A2", "Equipos", "cable", "cable", "Check that the cable is connected."),
  e("A2", "Software", "browser", "navegador", "Try a different browser, like Chrome."),
  e("A2", "Software", "folder", "carpeta", "Save the file in this folder."),
  e("A2", "Software", "settings", "configuración / ajustes", "Open the settings and click on Display."),
  // B1
  e("B1", "Soporte", "troubleshoot", "diagnosticar y resolver problemas", "Let's troubleshoot the problem step by step."),
  e("B1", "Soporte", "escalate", "escalar (a otro nivel)", "I need to escalate this ticket to the network team."),
  e("B1", "Red", "VPN", "VPN (red privada virtual)", "You need the VPN to access the server from home."),
  e("B1", "Software", "backup", "copia de seguridad", "Do you have a backup of these files?"),
  e("B1", "Seguridad", "two-factor authentication", "autenticación de dos factores", "Two-factor authentication protects your account."),
  e("B1", "Software", "driver", "controlador (driver)", "The printer needs a new driver."),
  e("B1", "Red", "bandwidth", "ancho de banda", "The video call uses a lot of bandwidth."),
  e("B1", "Software", "crash", "fallar / colgarse", "The application crashes when I open a report."),
  e("B1", "Soporte", "remote access", "acceso remoto", "Can I have remote access to your computer?"),
  e("B1", "Seguridad", "permissions", "permisos", "You don't have permissions for this folder."),
  e("B1", "Software", "storage", "almacenamiento", "Your storage is almost full."),
  e("B1", "Soporte", "issue", "problema / incidencia", "The issue started after the update."),
  e("B1", "Software", "reinstall", "reinstalar", "We may need to reinstall the application."),
  e("B1", "Soporte", "follow up", "hacer seguimiento", "I will follow up with you tomorrow morning."),
  e("B1", "Red", "outage", "caída del servicio", "There is an outage affecting all users."),
  // B2
  e("B2", "Soporte", "workaround", "solución temporal", "As a workaround, you can use the web version."),
  e("B2", "Seguridad", "phishing", "suplantación (phishing)", "This email looks like a phishing attempt."),
  e("B2", "Seguridad", "firewall", "cortafuegos", "The firewall is blocking the connection."),
  e("B2", "Software", "compatibility", "compatibilidad", "Check the compatibility with Windows 11."),
  e("B2", "Soporte", "root cause", "causa raíz", "We are still looking for the root cause."),
  e("B2", "Infraestructura", "server", "servidor", "The server will be offline during maintenance."),
  e("B2", "Infraestructura", "maintenance window", "ventana de mantenimiento", "The maintenance window is Saturday at 10 p.m."),
  e("B2", "Software", "deploy", "desplegar / publicar", "We will deploy the fix this afternoon."),
  e("B2", "Soporte", "service level agreement", "acuerdo de nivel de servicio (SLA)", "The service level agreement says we must respond in four hours."),
  e("B2", "Seguridad", "malware", "software malicioso", "Run a scan to check for malware."),
  e("B2", "Software", "roll back", "revertir", "If something fails, we will roll back the update."),
  e("B2", "Red", "latency", "latencia", "High latency makes the calls unstable."),
  e("B2", "Infraestructura", "migrate", "migrar", "We will migrate your mailbox next week."),
  e("B2", "Soporte", "prioritize", "priorizar", "We prioritize tickets that affect many users."),
  e("B2", "Soporte", "user-friendly", "fácil de usar", "The new portal is more user-friendly."),
  // C1
  e("C1", "Infraestructura", "redundancy", "redundancia", "Redundancy keeps the service running if one server fails."),
  e("C1", "Infraestructura", "scalability", "escalabilidad", "Scalability was the main reason to move to the cloud."),
  e("C1", "Seguridad", "vulnerability", "vulnerabilidad", "The patch fixes a critical vulnerability."),
  e("C1", "Seguridad", "encryption", "cifrado", "Encryption protects the data on lost laptops."),
  e("C1", "Soporte", "post-mortem", "análisis posterior al incidente", "We will share the post-mortem with the whole team."),
  e("C1", "Soporte", "stakeholders", "partes interesadas", "We must keep the stakeholders informed during the outage."),
  e("C1", "Infraestructura", "bottleneck", "cuello de botella", "The database is the bottleneck of the system."),
  e("C1", "Soporte", "mitigate", "mitigar", "We took steps to mitigate the impact on users."),
  e("C1", "Seguridad", "compliance", "cumplimiento normativo", "Compliance requires us to keep logs for a year."),
  e("C1", "Software", "deprecated", "obsoleto (en desuso)", "This version is deprecated and no longer supported."),
  e("C1", "Infraestructura", "failover", "conmutación por error", "The failover to the backup site took two minutes."),
  e("C1", "Soporte", "streamline", "agilizar / simplificar", "The new form will streamline the onboarding process."),
  e("C1", "Soporte", "downtime", "tiempo de inactividad", "The migration caused less downtime than expected."),
  e("C1", "Seguridad", "breach", "brecha (de seguridad)", "The company reported a data breach last month."),
  e("C1", "Soporte", "seamless", "fluido / sin interrupciones", "We want a seamless transition to the new system."),
];

/** Todo el mazo: soporte TI + inglés general. */
export const DECK: DeckEntry[] = [...IT_DECK, ...GENERAL_DECK];

/** Mazo según el enfoque. En mixto se intercalan TI y general para que lleguen las dos cosas cada día. */
export function deckFor(focus: Focus): DeckEntry[] {
  if (focus !== "MIXED") return DECK.filter((d) => inFocus(d.topic, focus));
  const out: DeckEntry[] = [];
  for (let i = 0; i < Math.max(IT_DECK.length, GENERAL_DECK.length); i++) {
    if (IT_DECK[i]) out.push(IT_DECK[i]);
    if (GENERAL_DECK[i]) out.push(GENERAL_DECK[i]);
  }
  return out;
}

export function deckEntry(term: string): DeckEntry | undefined {
  return DECK.find((d) => d.term === term);
}

/** Orden de niveles para introducir palabras: el tuyo, los superiores y al final los inferiores. */
export function levelOrder(level: Level): Level[] {
  const all: Level[] = ["A1", "A2", "B1", "B2", "C1"];
  const i = all.indexOf(level);
  return [...all.slice(i), ...all.slice(0, i).reverse()];
}

/** Palabras nuevas para hoy que el usuario aún no tiene. */
export function pickNewEntries(level: Level, existingTerms: Iterable<string>, limit: number, deck: DeckEntry[] = DECK): DeckEntry[] {
  if (limit <= 0) return [];
  const have = new Set([...existingTerms].map((t) => t.toLowerCase()));
  const out: DeckEntry[] = [];
  for (const lvl of levelOrder(level)) {
    for (const d of deck) {
      if (d.level !== lvl || have.has(d.term.toLowerCase())) continue;
      out.push(d);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** El ejemplo con el término oculto: «The ____ is blocking…». */
export function clozeExample(example: string, term: string): string {
  const idx = example.toLowerCase().indexOf(term.toLowerCase());
  if (idx < 0) return example;
  return `${example.slice(0, idx)}${"_".repeat(Math.max(4, Math.min(10, term.length)))}${example.slice(idx + term.length)}`;
}
