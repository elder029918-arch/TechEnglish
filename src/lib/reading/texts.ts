import type { Topic } from "@/lib/focus";
import type { Level } from "@/lib/levels";
import { GENERAL_TEXTS } from "./textsGeneral";

export interface ReadingQuestion {
  q: string;
  /** La primera opción es la correcta (se barajan al mostrarlas). */
  options: [string, string, string, string];
  explain: string;
}

export interface ReadingText {
  id: string;
  level: Level;
  kind: "Artículo de ayuda" | "Correo" | "Chat";
  title: string;
  paragraphs: string[];
  glossary: { term: string; es: string }[];
  questions: ReadingQuestion[];
  /** Tema: soporte TI (por defecto) o inglés general. */
  topic?: Topic;
}

const IT_TEXTS: ReadingText[] = [
  {
    id: "r-a1-1", level: "A1", kind: "Artículo de ayuda", title: "How to restart your computer",
    paragraphs: [
      "Is your computer slow? Restart it. First, save your files. Then click the Start button. Click Power and choose Restart.",
      "Wait two minutes. When the computer is on again, open your programs. If it is still slow, call the help desk.",
    ],
    glossary: [{ term: "save", es: "guardar" }, { term: "files", es: "archivos" }, { term: "Power", es: "encendido / apagado" }, { term: "help desk", es: "mesa de ayuda" }],
    questions: [
      { q: "What do you do first?", options: ["Save your files", "Call the help desk", "Click Restart", "Open your programs"], explain: "«First, save your files»: lo primero es guardar los archivos." },
      { q: "How long do you wait?", options: ["Two minutes", "Ten minutes", "One hour", "Two seconds"], explain: "«Wait two minutes»: esperas dos minutos." },
      { q: "When do you call the help desk?", options: ["If the computer is still slow", "Before you restart", "When you save your files", "Every morning"], explain: "«If it is still slow, call the help desk»: si sigue lento." },
    ],
  },
  {
    id: "r-a1-2", level: "A1", kind: "Correo", title: "Your new account",
    paragraphs: [
      "Hello Sofia, welcome to the company! Your username is sofia.diaz. Your temporary password is in a text message on your phone.",
      "Please change your password today. Your new password needs eight letters and one number. Thank you, IT Team.",
    ],
    glossary: [{ term: "username", es: "nombre de usuario" }, { term: "temporary", es: "temporal" }, { term: "change", es: "cambiar" }, { term: "needs", es: "necesita" }],
    questions: [
      { q: "Where is the temporary password?", options: ["In a text message", "In this email", "On a paper", "On the website"], explain: "«in a text message on your phone»: en un mensaje de texto." },
      { q: "When must Sofia change her password?", options: ["Today", "Tomorrow", "Next week", "Never"], explain: "«Please change your password today»." },
      { q: "What does the new password need?", options: ["Eight letters and one number", "Two numbers", "Her name", "Four letters"], explain: "«needs eight letters and one number»." },
    ],
  },
  {
    id: "r-a2-1", level: "A2", kind: "Artículo de ayuda", title: "Connecting to the office Wi-Fi",
    paragraphs: [
      "To connect your laptop to the office Wi-Fi, click the network icon at the bottom of the screen and choose \"Office-Staff\". Enter your company username and password.",
      "Do not use the \"Office-Guest\" network for work. It is slower and you can't open the shared folders. If you can't connect, check that Wi-Fi is turned on and try again. If it still doesn't work, open a ticket.",
    ],
    glossary: [{ term: "network icon", es: "ícono de red" }, { term: "bottom", es: "parte de abajo" }, { term: "shared folders", es: "carpetas compartidas" }, { term: "turned on", es: "encendido" }, { term: "open a ticket", es: "abrir un ticket (solicitud)" }],
    questions: [
      { q: "Which network should employees use for work?", options: ["Office-Staff", "Office-Guest", "Any network", "Their home network"], explain: "Deben elegir «Office-Staff»." },
      { q: "Why is Office-Guest bad for work?", options: ["It is slower and has no access to shared folders", "It needs a cable", "It is only for managers", "It costs money"], explain: "«It is slower and you can't open the shared folders»." },
      { q: "What should you do first if you can't connect?", options: ["Check that Wi-Fi is turned on", "Buy a new laptop", "Use Office-Guest", "Restart the router"], explain: "«check that Wi-Fi is turned on and try again»." },
    ],
  },
  {
    id: "r-a2-2", level: "A2", kind: "Chat", title: "A printer problem",
    paragraphs: [
      "Customer: Hi, I sent a document to the printer twenty minutes ago, but nothing came out.",
      "Agent: Sorry about that. Is there a red light on the printer?",
      "Customer: Yes, there is. And the screen says \"Paper jam\".",
      "Agent: OK, that means some paper is stuck inside. Open the front door carefully, remove the paper and close the door. Your document should print after that.",
    ],
    glossary: [{ term: "came out", es: "salió" }, { term: "Paper jam", es: "atasco de papel" }, { term: "stuck", es: "atascado" }, { term: "remove", es: "quitar" }, { term: "carefully", es: "con cuidado" }],
    questions: [
      { q: "What is the problem?", options: ["There is paper stuck in the printer", "The printer has no ink", "The document is too long", "The printer is off"], explain: "«Paper jam»: hay papel atascado." },
      { q: "When did the customer send the document?", options: ["Twenty minutes ago", "Two hours ago", "Yesterday", "Just now"], explain: "«twenty minutes ago»: hace veinte minutos." },
      { q: "What should the customer open?", options: ["The front door of the printer", "A new ticket", "The document again", "The paper tray only"], explain: "«Open the front door carefully»." },
    ],
  },
  {
    id: "r-b1-1", level: "B1", kind: "Artículo de ayuda", title: "Setting up multi-factor authentication",
    paragraphs: [
      "From next Monday, all employees must use multi-factor authentication (MFA) to sign in to their email. MFA adds an extra layer of security: besides your password, you will need a code from the authenticator app on your phone.",
      "To set it up, download the authenticator app, sign in to the security portal and scan the QR code. Keep your phone with you when you work from home. If you lose your phone or get a new one, contact the help desk before you try to sign in, so we can reset your MFA.",
    ],
    glossary: [{ term: "multi-factor authentication", es: "autenticación de varios factores" }, { term: "layer", es: "capa" }, { term: "besides", es: "además de" }, { term: "scan", es: "escanear" }, { term: "reset", es: "restablecer" }],
    questions: [
      { q: "What will employees need besides their password?", options: ["A code from an app on their phone", "A second password", "A badge", "A call from the help desk"], explain: "«you will need a code from the authenticator app on your phone»." },
      { q: "What should you do if you get a new phone?", options: ["Contact the help desk before signing in", "Scan the old QR code", "Stop using MFA", "Change your password"], explain: "«contact the help desk before you try to sign in, so we can reset your MFA»." },
      { q: "When does the new rule start?", options: ["Next Monday", "Today", "Next month", "It has already started"], explain: "«From next Monday»: a partir del próximo lunes." },
    ],
  },
  {
    id: "r-b1-2", level: "B1", kind: "Correo", title: "Laptop keeps overheating",
    paragraphs: [
      "Hi IT team, I think my laptop is overheating. It has been getting really hot over the last few days, and this afternoon it shut down twice while I was on a video call. The fan is very loud, even when I only have my email open.",
      "I usually work with the laptop on my bed when I'm at home. Could this be the problem? I have an important presentation on Thursday, so I'd appreciate it if someone could take a look before then. Thanks, Daniel",
    ],
    glossary: [{ term: "overheating", es: "sobrecalentándose" }, { term: "shut down", es: "se apagó" }, { term: "fan", es: "ventilador" }, { term: "loud", es: "ruidoso" }, { term: "take a look", es: "echar un vistazo, revisar" }],
    questions: [
      { q: "What happened this afternoon?", options: ["The laptop shut down twice", "The fan stopped", "He lost his presentation", "The email stopped working"], explain: "«this afternoon it shut down twice»." },
      { q: "What might be causing the problem?", options: ["Using the laptop on his bed", "Too many emails", "A broken screen", "The video call software"], explain: "Usar el portátil sobre la cama bloquea la ventilación: «Could this be the problem?»." },
      { q: "Why does Daniel want help soon?", options: ["He has a presentation on Thursday", "He is going on vacation", "His manager is angry", "The warranty ends today"], explain: "«I have an important presentation on Thursday»." },
    ],
  },
  {
    id: "r-b2-1", level: "B2", kind: "Correo", title: "Service disruption update",
    paragraphs: [
      "Dear colleagues, as many of you noticed, the CRM was unavailable this morning between 9:15 and 11:40. The disruption was caused by a failed database update that had been scheduled outside business hours but was delayed by the vendor.",
      "Our team rolled back the update and service was fully restored by midday. No customer data was lost. To prevent a recurrence, all future updates will require written confirmation from the vendor and will only be applied during the weekend maintenance window.",
      "We apologise for the inconvenience and thank you for your patience. If you are still experiencing issues, please raise a ticket marked as high priority.",
    ],
    glossary: [{ term: "disruption", es: "interrupción" }, { term: "vendor", es: "proveedor" }, { term: "rolled back", es: "revirtió (volvió a la versión anterior)" }, { term: "recurrence", es: "repetición" }, { term: "raise a ticket", es: "abrir un ticket" }],
    questions: [
      { q: "What caused the outage?", options: ["A database update that was delayed by the vendor", "A cyberattack", "A power cut in the office", "Too many users at once"], explain: "«caused by a failed database update ... delayed by the vendor»." },
      { q: "What will change in the future?", options: ["Updates will only be applied at weekends with vendor confirmation", "The CRM will be replaced", "Updates will happen every morning", "Users must restart their computers daily"], explain: "Necesitarán confirmación escrita y solo se aplicarán en la ventana de mantenimiento del fin de semana." },
      { q: "What does \"rolled back\" mean here?", options: ["Returned to the previous version", "Installed again faster", "Deleted the database", "Postponed until Monday"], explain: "«Roll back» = revertir un cambio y volver a la versión anterior." },
    ],
  },
  {
    id: "r-b2-2", level: "B2", kind: "Artículo de ayuda", title: "Spotting phishing emails",
    paragraphs: [
      "Phishing emails are designed to trick you into revealing passwords or installing malware. They often create a sense of urgency, such as claiming your account will be suspended unless you act immediately.",
      "Before clicking any link, hover over it to check where it really leads, and look carefully at the sender's address: attackers frequently use domains that closely resemble legitimate ones. Our IT department will never ask for your password by email.",
      "If you suspect an email is fraudulent, use the \"Report phishing\" button instead of simply deleting it. That way, the security team can block similar messages for everyone.",
    ],
    glossary: [{ term: "trick you into", es: "engañarte para que" }, { term: "urgency", es: "urgencia" }, { term: "hover over", es: "pasar el cursor por encima" }, { term: "resemble", es: "parecerse a" }, { term: "fraudulent", es: "fraudulento" }],
    questions: [
      { q: "What is a common sign of phishing?", options: ["A sense of urgency", "A long signature", "An attachment from your manager", "A message in Spanish"], explain: "«They often create a sense of urgency»." },
      { q: "Why should you report rather than delete the email?", options: ["So the security team can block similar messages", "Because deleting is not possible", "To get a reward", "So the attacker is warned"], explain: "«the security team can block similar messages for everyone»." },
      { q: "What will the IT department never do?", options: ["Ask for your password by email", "Send security tips", "Block suspicious emails", "Install updates"], explain: "«will never ask for your password by email»." },
    ],
  },
  {
    id: "r-c1-1", level: "C1", kind: "Artículo de ayuda", title: "Why we are moving to zero trust",
    paragraphs: [
      "Traditionally, corporate networks relied on a perimeter model: once a device was inside the office network, it was implicitly trusted. With the shift to remote and hybrid work, that assumption no longer holds, since employees routinely connect from home networks and personal devices that we have little visibility into.",
      "Under a zero-trust approach, every request is verified regardless of where it originates. Access is granted on a least-privilege basis and continuously re-evaluated based on signals such as device health, location and behaviour. In practice, you may occasionally be prompted to re-authenticate, particularly when accessing sensitive systems from an unfamiliar location.",
      "While this may feel like added friction at first, it significantly reduces the blast radius of a compromised account, which is by far the most common entry point in the incidents we handle.",
    ],
    glossary: [{ term: "perimeter", es: "perímetro" }, { term: "implicitly", es: "implícitamente" }, { term: "least-privilege", es: "mínimo privilegio" }, { term: "friction", es: "fricción, incomodidad" }, { term: "blast radius", es: "alcance del daño" }],
    questions: [
      { q: "Why is the perimeter model no longer suitable?", options: ["Employees often connect from outside the office network", "Office networks have become too fast", "It is too expensive to maintain", "Personal devices are banned"], explain: "Con el trabajo remoto e híbrido, la suposición de confiar en lo que está «dentro» ya no sirve." },
      { q: "When are you most likely to be asked to re-authenticate?", options: ["Accessing sensitive systems from an unfamiliar location", "Every time you open your email", "Only on Mondays", "When you are in the office"], explain: "«particularly when accessing sensitive systems from an unfamiliar location»." },
      { q: "What is the main benefit mentioned?", options: ["It limits the damage of a compromised account", "It removes the need for passwords", "It makes logging in faster", "It replaces antivirus software"], explain: "Reduce el «blast radius» (alcance del daño) de una cuenta comprometida." },
    ],
  },
  {
    id: "r-c1-2", level: "C1", kind: "Correo", title: "Escalation: recurring sync failures",
    paragraphs: [
      "Hi Laura, I'm escalating ticket 4521 as it has now been reopened three times. The user's mailbox intermittently stops syncing on mobile, and although resetting the device profile resolves it temporarily, the issue invariably resurfaces within a couple of days.",
      "I've ruled out the device itself, since the same behaviour occurs on a replacement phone, and the user's licence is correctly assigned. My working hypothesis is that a conditional access policy is intermittently blocking the token refresh, but I don't have the permissions to review the sign-in logs in enough detail to confirm it.",
      "Given that the user is a regional director who relies heavily on mobile email while travelling, I'd appreciate it if this could be prioritised. Happy to walk you through what I've tried so far.",
    ],
    glossary: [{ term: "intermittently", es: "de forma intermitente" }, { term: "invariably", es: "invariablemente, siempre" }, { term: "resurfaces", es: "reaparece" }, { term: "ruled out", es: "descarté" }, { term: "walk you through", es: "explicarte paso a paso" }],
    questions: [
      { q: "Why does the writer think the phone is not the cause?", options: ["The problem also happens on a replacement phone", "The phone is brand new", "The user never uses mobile email", "The licence is missing"], explain: "«the same behaviour occurs on a replacement phone»." },
      { q: "Why is the ticket being escalated?", options: ["It keeps reopening and the agent lacks permissions to confirm the cause", "The user asked for a new phone", "The licence has expired", "Laura is the user's manager"], explain: "Se ha reabierto tres veces y no tiene permisos para revisar los registros." },
      { q: "What does \"ruled out\" mean?", options: ["Excluded as a possible cause", "Confirmed as the cause", "Fixed permanently", "Reported to a manager"], explain: "«Rule out» = descartar una posibilidad." },
    ],
  },
];

export const READING_TEXTS: ReadingText[] = [...IT_TEXTS, ...GENERAL_TEXTS];

export function readingTextById(id: string): ReadingText | undefined {
  return READING_TEXTS.find((t) => t.id === id);
}

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Opciones barajadas de forma determinista (sin revelar cuál es la correcta). value = índice original. */
export function shuffledOptions(textId: string, qIndex: number, options: readonly string[]): { label: string; value: number }[] {
  return options
    .map((label, value) => ({ label, value, k: hash(`${textId}:${qIndex}:${label}`) }))
    .sort((a, b) => a.k - b.k)
    .map(({ label, value }) => ({ label, value }));
}

export type TextPart = { text: string; term?: string };

/** Divide un párrafo marcando las palabras del glosario (sin distinguir mayúsculas). */
export function markGlossary(paragraph: string, terms: string[]): TextPart[] {
  if (!terms.length) return [{ text: paragraph }];
  const escaped = [...terms].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");
  const out: TextPart[] = [];
  let last = 0;
  for (const m of paragraph.matchAll(re)) {
    if (m.index! > last) out.push({ text: paragraph.slice(last, m.index) });
    const term = terms.find((t) => t.toLowerCase() === m[0].toLowerCase())!;
    out.push({ text: m[0], term });
    last = m.index! + m[0].length;
  }
  if (last < paragraph.length) out.push({ text: paragraph.slice(last) });
  return out;
}
