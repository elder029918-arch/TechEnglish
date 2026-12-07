import type { Topic } from "@/lib/focus";
import type { Level } from "@/lib/levels";
import { GENERAL_SENTENCES } from "./bankGeneral";

/**
 * Frases de soporte para dictado y «completa la frase».
 * Las palabras entre [corchetes] son los huecos del modo completar. Sin cifras (se escriben con letras).
 */
export interface ListeningSentence {
  id: string;
  level: Level;
  marked: string;
  es: string;
  /** Tema: soporte TI (por defecto) o inglés general. */
  topic?: Topic;
}

const s = (id: string, level: Level, marked: string, es: string): ListeningSentence => ({ id, level, marked, es });

const IT_SENTENCES: ListeningSentence[] = [
  // A1
  s("a1-1", "A1", "Please [restart] your computer.", "Por favor, reinicia tu computador."),
  s("a1-2", "A1", "My [password] does not work.", "Mi contraseña no funciona."),
  s("a1-3", "A1", "The [printer] is not on.", "La impresora no está encendida."),
  s("a1-4", "A1", "What is your [name], please?", "¿Cuál es tu nombre, por favor?"),
  s("a1-5", "A1", "I can [help] you now.", "Puedo ayudarte ahora."),
  s("a1-6", "A1", "The [screen] is black.", "La pantalla está negra."),
  s("a1-7", "A1", "Is the [cable] connected?", "¿Está conectado el cable?"),
  s("a1-8", "A1", "Please [wait] one minute.", "Por favor, espera un minuto."),
  s("a1-9", "A1", "I have a new [laptop].", "Tengo un portátil nuevo."),
  s("a1-10", "A1", "The internet is very [slow] today.", "El internet está muy lento hoy."),
  s("a1-11", "A1", "Can you [see] the email?", "¿Puedes ver el correo?"),
  s("a1-12", "A1", "Thank you for [calling] the help desk.", "Gracias por llamar a la mesa de ayuda."),
  // A2
  s("a2-1", "A2", "I can't [log in] to my account.", "No puedo iniciar sesión en mi cuenta."),
  s("a2-2", "A2", "Your account was [locked] this morning.", "Tu cuenta se bloqueó esta mañana."),
  s("a2-3", "A2", "Did you [install] the update yesterday?", "¿Instalaste la actualización ayer?"),
  s("a2-4", "A2", "Please check your [Wi-Fi] connection.", "Por favor, revisa tu conexión wifi."),
  s("a2-5", "A2", "What does the error [message] say?", "¿Qué dice el mensaje de error?"),
  s("a2-6", "A2", "I will open a [ticket] for you.", "Voy a abrir un ticket para ti."),
  s("a2-7", "A2", "The file is in the shared [folder].", "El archivo está en la carpeta compartida."),
  s("a2-8", "A2", "Try to [close] the program and open it again.", "Intenta cerrar el programa y abrirlo de nuevo."),
  s("a2-9", "A2", "My computer was working [yesterday].", "Mi computador funcionaba ayer."),
  s("a2-10", "A2", "Can you send me a [screenshot]?", "¿Me puedes enviar una captura de pantalla?"),
  s("a2-11", "A2", "The meeting [starts] in ten minutes.", "La reunión empieza en diez minutos."),
  s("a2-12", "A2", "I [forgot] my password again.", "Olvidé mi contraseña otra vez."),
  // B1
  s("b1-1", "B1", "I've already [restarted] the router twice.", "Ya reinicié el router dos veces."),
  s("b1-2", "B1", "Could you tell me when the problem [started]?", "¿Me podrías decir cuándo empezó el problema?"),
  s("b1-3", "B1", "You need to connect to the [VPN] before you open the files.", "Necesitas conectarte a la VPN antes de abrir los archivos."),
  s("b1-4", "B1", "I'm going to [escalate] this to the network team.", "Voy a escalar esto al equipo de redes."),
  s("b1-5", "B1", "The application keeps [crashing] when I save a report.", "La aplicación se sigue cerrando cuando guardo un informe."),
  s("b1-6", "B1", "Have you tried clearing your browser [cache]?", "¿Has intentado borrar la caché del navegador?"),
  s("b1-7", "B1", "Let me take [remote] control of your computer.", "Déjame tomar el control remoto de tu computador."),
  s("b1-8", "B1", "We'll [follow up] with you by email tomorrow.", "Te haremos seguimiento por correo mañana."),
  s("b1-9", "B1", "The update should take about [twenty] minutes.", "La actualización debería tardar unos veinte minutos."),
  s("b1-10", "B1", "You don't have [permission] to open this folder.", "No tienes permiso para abrir esta carpeta."),
  s("b1-11", "B1", "Make sure you have a [backup] before we start.", "Asegúrate de tener una copia de seguridad antes de empezar."),
  s("b1-12", "B1", "There's a known [issue] with the latest version.", "Hay un problema conocido con la última versión."),
  // B2
  s("b2-1", "B2", "As a [workaround], you could use the web version for now.", "Como solución temporal, podrías usar la versión web por ahora."),
  s("b2-2", "B2", "We're still trying to identify the [root cause] of the outage.", "Todavía estamos intentando identificar la causa raíz de la caída."),
  s("b2-3", "B2", "If it happens again, please let us know [straight away].", "Si vuelve a pasar, avísanos de inmediato."),
  s("b2-4", "B2", "That email looks like a [phishing] attempt, so don't click the link.", "Ese correo parece un intento de phishing, así que no hagas clic en el enlace."),
  s("b2-5", "B2", "The [firewall] might be blocking the connection to the server.", "El cortafuegos podría estar bloqueando la conexión al servidor."),
  s("b2-6", "B2", "I'd recommend [rolling back] to the previous version.", "Recomendaría volver a la versión anterior."),
  s("b2-7", "B2", "The [maintenance] window is scheduled for Saturday night.", "La ventana de mantenimiento está programada para el sábado por la noche."),
  s("b2-8", "B2", "I completely [understand] how frustrating this must be.", "Entiendo completamente lo frustrante que debe ser esto."),
  s("b2-9", "B2", "Your mailbox will be [migrated] over the weekend.", "Tu buzón será migrado durante el fin de semana."),
  s("b2-10", "B2", "We [prioritize] incidents that affect the whole department.", "Priorizamos los incidentes que afectan a todo el departamento."),
  s("b2-11", "B2", "Would you mind [holding] the line for a moment?", "¿Te importaría esperar en la línea un momento?"),
  s("b2-12", "B2", "The issue seems to be [related] to the latest driver update.", "El problema parece estar relacionado con la última actualización del controlador."),
  // C1
  s("c1-1", "C1", "Had we [deployed] the patch earlier, the breach could have been avoided.", "Si hubiéramos desplegado el parche antes, se podría haber evitado la brecha."),
  s("c1-2", "C1", "We've put several measures in place to [mitigate] the impact.", "Hemos implementado varias medidas para mitigar el impacto."),
  s("c1-3", "C1", "The [bottleneck] turned out to be the authentication service.", "El cuello de botella resultó ser el servicio de autenticación."),
  s("c1-4", "C1", "I'll keep the [stakeholders] posted until the service is fully restored.", "Mantendré informadas a las partes interesadas hasta que el servicio se restablezca por completo."),
  s("c1-5", "C1", "That version has been [deprecated], so it no longer receives security fixes.", "Esa versión quedó obsoleta, así que ya no recibe correcciones de seguridad."),
  s("c1-6", "C1", "The [failover] kicked in automatically, so most users didn't notice anything.", "La conmutación por error se activó sola, así que la mayoría de usuarios no notó nada."),
  s("c1-7", "C1", "We're aiming for a [seamless] transition with minimal downtime.", "Buscamos una transición fluida con el mínimo tiempo de inactividad."),
  s("c1-8", "C1", "Encryption is [mandatory] for every laptop that leaves the office.", "El cifrado es obligatorio para todo portátil que salga de la oficina."),
  s("c1-9", "C1", "The post-mortem will outline what went wrong and how to [prevent] it.", "El análisis posterior explicará qué falló y cómo evitarlo."),
  s("c1-10", "C1", "Unless the vendor [releases] a fix, we'll have to live with the workaround.", "A menos que el proveedor publique una solución, tendremos que vivir con la alternativa."),
  s("c1-11", "C1", "Bear with me while I [look into] the logs.", "Ten paciencia mientras reviso los registros."),
  s("c1-12", "C1", "It's worth [double-checking] the settings before we escalate.", "Vale la pena volver a revisar la configuración antes de escalar."),
];

export const SENTENCES: ListeningSentence[] = [...IT_SENTENCES, ...GENERAL_SENTENCES];

export type Segment = { text: string; blank: boolean };

/** Divide la frase marcada en trozos de texto y huecos. */
export function segments(marked: string): Segment[] {
  const out: Segment[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  for (const m of marked.matchAll(re)) {
    if (m.index! > last) out.push({ text: marked.slice(last, m.index), blank: false });
    out.push({ text: m[1], blank: true });
    last = m.index! + m[0].length;
  }
  if (last < marked.length) out.push({ text: marked.slice(last), blank: false });
  return out;
}

/** Texto plano (lo que dice la voz y lo que se dicta). */
export function plainText(marked: string): string {
  return marked.replace(/\[([^\]]+)\]/g, "$1");
}

export function sentenceById(id: string): ListeningSentence | undefined {
  return SENTENCES.find((x) => x.id === id);
}
