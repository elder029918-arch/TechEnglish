import type { WritingTask } from "./tasks";

/** Tareas de escritura de la vida diaria (inglés general). */
export const GENERAL_WRITING_TASKS: WritingTask[] = [
  {
    id: "gw-a1-1", topic: "general", level: "A1", kind: "Correo", title: "Preséntate", from: "Jenny (nueva amiga por internet)",
    message: "Hi! My name is Jenny. I am from Canada. I am a nurse. Tell me about you!",
    instruction: "Responde a Jenny: tu nombre, de dónde eres, tu trabajo y una cosa que te gusta hacer.",
    minWords: 15, phrases: ["Hi Jenny!", "My name is…", "I am from…", "I like…"],
  },
  {
    id: "gw-a1-2", topic: "general", level: "A1", kind: "Correo", title: "Invitación de cumpleaños", from: "Mark (compañero)",
    message: "Hello! It is my birthday on Saturday. There is a party at my house at 7 pm. Can you come?",
    instruction: "Responde a Mark: felicítalo, di que sí puedes ir y pregunta si debes llevar algo.",
    minWords: 15, phrases: ["Happy birthday!", "Yes, I can come.", "Can I bring something?"],
  },
  {
    id: "gw-a2-1", topic: "general", level: "A2", kind: "Correo", title: "Reservar en un hotel", from: "Tú escribes al hotel",
    message: "Sea View Hotel — Contact us: Write to us to book a room. Tell us the dates, the number of people and any special requests.",
    instruction: "Escribe al hotel: quieres una habitación doble para dos noches (di las fechas), pregunta el precio y si el desayuno está incluido.",
    minWords: 25, phrases: ["I would like to book…", "from … to …", "How much is…?", "Is breakfast included?"],
  },
  {
    id: "gw-a2-2", topic: "general", level: "A2", kind: "Correo", title: "Tu fin de semana", from: "Sara (amiga)",
    message: "Hey! How was your weekend? Did you do anything fun? I went hiking with my brother.",
    instruction: "Cuéntale a Sara qué hiciste el fin de semana (en pasado): adónde fuiste, con quién y qué te gustó.",
    minWords: 25, phrases: ["My weekend was…", "On Saturday I went…", "It was really…"],
  },
  {
    id: "gw-b1-1", topic: "general", level: "B1", kind: "Correo", title: "Queja en una tienda en línea", from: "Tú escribes a la tienda",
    message: "ShopNow Customer Service — How can we help? Please describe your problem with your order.",
    instruction: "Escribe una queja: pediste unos zapatos hace dos semanas, llegaron en una talla equivocada. Explica el problema y pide un cambio o reembolso.",
    minWords: 45, phrases: ["I am writing to complain about…", "Unfortunately,…", "I would like to…", "I look forward to hearing from you."],
  },
  {
    id: "gw-b1-2", topic: "general", level: "B1", kind: "Correo", title: "Recomendar tu ciudad", from: "Peter (viene de visita)",
    message: "I'm visiting your city next month for four days. What should I see? Any food I must try? Is public transport easy to use?",
    instruction: "Responde a Peter: recomienda dos lugares, una comida típica y explica cómo moverse por la ciudad.",
    minWords: 45, phrases: ["You should definitely visit…", "Don't leave without trying…", "The easiest way to get around is…"],
  },
  {
    id: "gw-b2-1", topic: "general", level: "B2", kind: "Correo", title: "Pedir un día libre", from: "Tú escribes a tu jefa",
    message: "Write to your manager, Karen, to ask for next Friday off.",
    instruction: "Pide el viernes libre por un asunto familiar: explica brevemente el motivo, cómo dejarás cubierto tu trabajo y ofrece alternativas.",
    minWords: 60, phrases: ["I was wondering if I could…", "I'll make sure that…", "If that's not possible,…"],
  },
  {
    id: "gw-b2-2", topic: "general", level: "B2", kind: "Correo", title: "Reseña de un restaurante", from: "Sitio de reseñas",
    message: "Write a review of a restaurant you visited recently. Mention the food, the service, the atmosphere and the price.",
    instruction: "Escribe una reseña equilibrada: lo bueno, lo malo y si lo recomendarías.",
    minWords: 60, phrases: ["I recently had dinner at…", "The highlight was…", "On the downside,…", "Overall, I would…"],
  },
  {
    id: "gw-c1-1", topic: "general", level: "C1", kind: "Correo", title: "Carta de motivación", from: "Programa de voluntariado",
    message: "We are looking for volunteers to teach basic computer skills to older adults. Tell us why you would be a good fit.",
    instruction: "Escribe una carta de motivación convincente: experiencia, habilidades, por qué te interesa y qué aportarías.",
    minWords: 80, phrases: ["I am writing to express my interest in…", "Having worked in…", "I am confident that…"],
  },
  {
    id: "gw-c1-2", topic: "general", level: "C1", kind: "Correo", title: "Opinión: redes sociales", from: "Periódico local",
    message: "Readers' corner: Do social networks bring people together or push them apart? Send us your opinion.",
    instruction: "Escribe un texto de opinión con argumentos a favor y en contra, y una conclusión clara.",
    minWords: 80, phrases: ["It is often argued that…", "On the other hand,…", "All things considered,…"],
  },
];
