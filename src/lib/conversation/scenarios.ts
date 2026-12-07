import type { CefrLevel } from "@/generated/prisma/enums";
import type { Topic } from "@/lib/focus";
import { GENERAL_SCENARIOS } from "./scenariosGeneral";

/** Llamada simulada: el estudiante es el agente de soporte y la IA es el cliente. */
export interface Scenario {
  id: string;
  title: string;
  /** Resumen en español para la lista. */
  summary: string;
  level: CefrLevel;
  /** Quién llama (para el system prompt, en inglés). */
  customer: string;
  /** El problema real que el agente debe descubrir y resolver. */
  problem: string;
  /** Primera frase del cliente. */
  opener: string;
  /** Pistas en español de frases útiles. */
  tips: string[];
  /** Tema: soporte TI (por defecto) o inglés general. */
  topic?: Topic;
  /** Solo inglés general: papel del estudiante y de la IA (en inglés), y etiqueta en español. */
  studentRole?: string;
  partnerRole?: string;
  partnerLabel?: string;
}

const IT_SCENARIOS: Scenario[] = [
  {
    id: "password-reset",
    title: "Contraseña bloqueada",
    summary: "Una usuaria no puede entrar a su correo porque bloqueó la cuenta.",
    level: "A2",
    customer: "Maria, an accountant. Polite but in a hurry; she has a meeting in 15 minutes.",
    problem:
      "She typed the wrong password five times and her account is locked. The fix: verify her identity (employee ID 4821), unlock the account and send a temporary password; she must change it at next login.",
    opener: "Hi, good morning. I can't log in to my email. It says my account is locked.",
    tips: ["Can I have your employee ID, please?", "I'm going to unlock your account now.", "You'll need to change it the next time you log in."],
  },
  {
    id: "printer",
    title: "La impresora no imprime",
    summary: "Un cliente manda documentos a la impresora y no sale nada.",
    level: "A2",
    customer: "Tom, a sales manager. Friendly, not technical at all.",
    problem:
      "The office printer shows 'offline' on his laptop because he is connected to the guest Wi-Fi instead of the corporate network. The fix: connect to the corporate Wi-Fi and resend the document.",
    opener: "Hello? Yes, hi. I'm trying to print a contract but nothing comes out of the printer.",
    tips: ["Which printer are you using?", "Could you check which Wi-Fi network you're connected to?", "Please try printing again."],
  },
  {
    id: "vpn",
    title: "La VPN no conecta",
    summary: "Un empleado que trabaja desde casa no logra conectarse a la VPN.",
    level: "B1",
    customer: "Kevin, a developer working from home. A bit frustrated; he already restarted his computer twice.",
    problem:
      "The VPN client fails with an authentication error because his MFA app is on his old phone. The fix: re-register MFA on the new phone through the self-service portal, then reconnect.",
    opener: "Hey, I've been trying to connect to the VPN for like twenty minutes and it keeps failing.",
    tips: ["What error message do you see exactly?", "Have you changed your phone recently?", "Let's re-register your authenticator app."],
  },
  {
    id: "slow-laptop",
    title: "Portátil muy lento",
    summary: "Una clienta se queja de que su portátil está lentísimo desde ayer.",
    level: "B1",
    customer: "Linda, a project manager. Impatient; she thinks the laptop is broken and wants a new one.",
    problem:
      "A pending Windows update has been failing in the background and using 100% of the disk. The fix: restart to complete the update, then check Task Manager; if it continues, open a ticket for a hardware check.",
    opener: "My laptop is incredibly slow since yesterday. Honestly, I think I need a new one.",
    tips: ["When did you first notice the problem?", "Could you open the Task Manager for me?", "I'd recommend restarting to finish the update."],
  },
  {
    id: "outlook-sync",
    title: "Correo que no sincroniza",
    summary: "Los correos no llegan al teléfono de un gerente, pero sí al computador.",
    level: "B2",
    customer: "Mr. Davis, a regional director. Formal, demanding and short on patience; he expects a clear timeline.",
    problem:
      "His mobile mail app stopped syncing after his password was changed yesterday; the phone still has the old password saved. The fix: remove and re-add the account in the app (or update the password), then confirm a test email arrives. Set expectations professionally.",
    opener: "Good afternoon. I haven't received a single email on my phone since yesterday, and this is unacceptable.",
    tips: ["I completely understand how frustrating this is.", "Did you change your password recently?", "I'll stay on the line until we confirm it's working."],
  },
  {
    id: "software-install",
    title: "Instalar un programa",
    summary: "Una diseñadora necesita un programa y no tiene permisos de administrador.",
    level: "B2",
    customer: "Aisha, a graphic designer. Polite but insists it's urgent for a client deadline.",
    problem:
      "She needs a design tool that requires admin rights. Policy: software must come from the company portal; if it's not there, a manager must approve a request (usually 24 hours). Offer the portal and a workaround (a temporary licence in the web version).",
    opener: "Hi! I need to install a design program for a client project, but it's asking for an admin password.",
    tips: ["Is the program available in the Company Portal?", "Unfortunately, I can't grant admin rights without approval.", "In the meantime, you could use the web version."],
  },
];

export const SCENARIOS: Scenario[] = [...IT_SCENARIOS, ...GENERAL_SCENARIOS];

export function scenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
