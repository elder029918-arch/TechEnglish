import type { Topic } from "@/lib/focus";
import type { Level } from "@/lib/levels";
import { GENERAL_WRITING_TASKS } from "./tasksGeneral";

export interface WritingTask {
  id: string;
  level: Level;
  kind: "Ticket" | "Correo";
  title: string;
  from: string;
  /** Mensaje del cliente (en inglés). */
  message: string;
  /** Qué debe escribir (en español). */
  instruction: string;
  minWords: number;
  /** Frases útiles para empezar. */
  phrases: string[];
  /** Tema: soporte TI (por defecto) o inglés general. */
  topic?: Topic;
}

const IT_WRITING_TASKS: WritingTask[] = [
  {
    id: "w-a1-1", level: "A1", kind: "Ticket", title: "No puedo imprimir", from: "Ana (Recepción)",
    message: "Hello. I can not print. The printer is on. Please help.",
    instruction: "Responde a Ana: salúdala, pregúntale el nombre de la impresora y dile que reinicie la impresora.",
    minWords: 15, phrases: ["Hello Ana,", "What is the name of the printer?", "Please restart the printer."],
  },
  {
    id: "w-a1-2", level: "A1", kind: "Correo", title: "Contraseña nueva", from: "Luis (Ventas)",
    message: "Hi. I am new. I need a password for my email. Thank you.",
    instruction: "Responde a Luis: dale la bienvenida, dile que su contraseña temporal está en un mensaje de texto y que debe cambiarla hoy.",
    minWords: 15, phrases: ["Welcome to the team!", "Your temporary password is in a text message.", "Please change it today."],
  },
  {
    id: "w-a2-1", level: "A2", kind: "Ticket", title: "Wi-Fi lento", from: "Carlos (Finanzas)",
    message: "Hi, the Wi-Fi in the second floor is very slow since this morning. I can't open my reports. Can you check it?",
    instruction: "Responde a Carlos: agradece el aviso, dile que estás revisando el router del segundo piso y pídele que mientras tanto use el cable de red.",
    minWords: 25, phrases: ["Thank you for letting us know.", "I am checking the router on the second floor.", "In the meantime, please use a network cable."],
  },
  {
    id: "w-a2-2", level: "A2", kind: "Correo", title: "Laptop nueva", from: "María (Recursos Humanos)",
    message: "Hello, my laptop is very old and it is very slow. Can I have a new one? What do I need to do?",
    instruction: "Responde a María: explica que debe pedir la laptop en el portal de TI con la aprobación de su jefe, y que la entrega tarda unos cinco días.",
    minWords: 25, phrases: ["You can request a new laptop in the IT portal.", "Your manager needs to approve it.", "Delivery takes about five days."],
  },
  {
    id: "w-b1-1", level: "B1", kind: "Ticket", title: "VPN se desconecta", from: "Jorge (Trabajo remoto)",
    message: "Hi team, my VPN keeps disconnecting every ten minutes while I work from home. I've already restarted my laptop twice. It's really affecting my work.",
    instruction: "Responde a Jorge: muestra empatía, pide dos datos (versión del cliente VPN y si usa Wi-Fi o cable) y da un paso para probar mientras tanto.",
    minWords: 40, phrases: ["I'm sorry to hear that", "Could you tell me...", "In the meantime, could you try..."],
  },
  {
    id: "w-b1-2", level: "B1", kind: "Correo", title: "Mantenimiento programado", from: "Tu jefe",
    message: "Please write a short email to all employees. The email server will be down on Saturday from 10 pm to 2 am for maintenance.",
    instruction: "Escribe el correo a todos los empleados: qué pasará, cuándo, qué deben hacer (guardar su trabajo) y a quién contactar si tienen dudas.",
    minWords: 45, phrases: ["Dear all,", "Please note that...", "If you have any questions, please contact..."],
  },
  {
    id: "w-b2-1", level: "B2", kind: "Ticket", title: "Cliente molesto", from: "Patricia (Gerente comercial)",
    message: "This is the third time this month that I can't access the CRM before a client meeting. Nobody has fixed it properly. I need a real solution, not another restart.",
    instruction: "Responde a Patricia: reconoce el problema sin excusas, explica que escalaste el caso al equipo del CRM para encontrar la causa raíz, ofrece una solución temporal y un compromiso de seguimiento.",
    minWords: 60, phrases: ["I completely understand your frustration", "I've escalated this to...", "As a temporary workaround...", "I'll follow up with you by..."],
  },
  {
    id: "w-b2-2", level: "B2", kind: "Correo", title: "Alerta de phishing", from: "Seguridad informática",
    message: "Several users have received a fake email asking them to reset their password through a suspicious link. Please warn everyone.",
    instruction: "Escribe una alerta a todos: describe el correo falso, explica cómo reconocerlo, qué no hacer y qué hacer si ya hicieron clic.",
    minWords: 60, phrases: ["We have detected...", "Do not click...", "If you have already..."],
  },
  {
    id: "w-c1-1", level: "C1", kind: "Correo", title: "Informe de incidente", from: "Dirección",
    message: "Yesterday's two-hour outage affected all sales staff. Management wants a short summary: what happened, the impact, and what you will do to prevent it.",
    instruction: "Escribe un resumen del incidente para la dirección: causa, impacto, cómo se resolvió y medidas preventivas. Tono formal y conciso.",
    minWords: 80, phrases: ["Summary of the incident", "The root cause was...", "To prevent a recurrence, we will..."],
  },
  {
    id: "w-c1-2", level: "C1", kind: "Ticket", title: "Negar una petición", from: "Andrés (Marketing)",
    message: "I need admin rights on my laptop today to install a design tool. My deadline is tomorrow, so please just give me access.",
    instruction: "Responde a Andrés: niega con tacto los permisos de administrador (política de seguridad), ofrece una alternativa rápida (instalarlo tú de forma remota hoy) y mantén una relación cordial.",
    minWords: 70, phrases: ["I understand the deadline is tight", "Unfortunately, our security policy...", "What I can do is..."],
  },
];

export const WRITING_TASKS: WritingTask[] = [...IT_WRITING_TASKS, ...GENERAL_WRITING_TASKS];

export function writingTaskById(id: string): WritingTask | undefined {
  return WRITING_TASKS.find((t) => t.id === id);
}

/** Texto de la tarea para la IA. */
export function taskForAi(t: WritingTask): string {
  return `${t.kind === "Ticket" ? "Reply to this IT support ticket" : t.topic === "general" ? "Write this everyday email or text" : "Write this email"}.
From: ${t.from}
Message: "${t.message}"
What the student must write (in Spanish): ${t.instruction}
Minimum length: ${t.minWords} words.`;
}
