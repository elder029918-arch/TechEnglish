import type { ReadingText } from "./texts";

/** Lecturas de la vida diaria (inglés general). La primera opción de cada pregunta es la correcta. */
export const GENERAL_TEXTS: ReadingText[] = [
  {
    id: "gr-a1-1", topic: "general", level: "A1", kind: "Correo", title: "A message from a friend",
    paragraphs: [
      "Hi Carlos! I am in London now. The city is big and beautiful. The weather is cold and it rains every day.",
      "I live with a family. They have two children and a dog. I go to English class in the morning. In the afternoon I walk in the park. See you soon! Laura",
    ],
    glossary: [{ term: "weather", es: "clima" }, { term: "rains", es: "llueve" }, { term: "children", es: "niños, hijos" }, { term: "afternoon", es: "tarde" }],
    questions: [
      { q: "Where is Laura?", options: ["In London", "In Madrid", "In a park in Spain", "At home"], explain: "«I am in London now»." },
      { q: "How is the weather?", options: ["Cold and rainy", "Hot and sunny", "Warm", "Windy and dry"], explain: "«The weather is cold and it rains every day»." },
      { q: "What does Laura do in the morning?", options: ["She goes to English class", "She walks in the park", "She works", "She sleeps"], explain: "«I go to English class in the morning»." },
    ],
  },
  {
    id: "gr-a1-2", topic: "general", level: "A1", kind: "Artículo de ayuda", title: "Café Luna menu",
    paragraphs: [
      "Welcome to Café Luna! We are open every day from eight in the morning to six in the evening.",
      "Breakfast: eggs and toast, or fruit with yogurt. Lunch: chicken salad, vegetable soup or a cheese sandwich. Drinks: coffee, tea, orange juice and water. Free Wi-Fi for customers.",
    ],
    glossary: [{ term: "open", es: "abierto" }, { term: "toast", es: "pan tostado" }, { term: "soup", es: "sopa" }, { term: "Free", es: "gratis" }],
    questions: [
      { q: "When does the café close?", options: ["At six in the evening", "At eight in the morning", "At midnight", "On Sundays"], explain: "«from eight in the morning to six in the evening»." },
      { q: "What can you eat for lunch?", options: ["Vegetable soup", "Eggs and toast", "Fruit with yogurt", "Pizza"], explain: "Lunch: chicken salad, vegetable soup or a cheese sandwich." },
      { q: "Who can use the Wi-Fi?", options: ["Customers", "Only the staff", "Nobody", "Children"], explain: "«Free Wi-Fi for customers»." },
    ],
  },
  {
    id: "gr-a2-1", topic: "general", level: "A2", kind: "Correo", title: "Your booking confirmation",
    paragraphs: [
      "Dear Mr. Gómez, thank you for booking with Sea View Hotel. Your reservation is for a double room from Friday the 12th to Monday the 15th. Breakfast is included.",
      "Check-in is from 3 pm and check-out is before 11 am. If you arrive after midnight, please call us so we can leave your key at the security desk. Parking costs ten dollars per night.",
    ],
    glossary: [{ term: "booking", es: "reserva" }, { term: "included", es: "incluido" }, { term: "Check-in", es: "registro de entrada" }, { term: "security desk", es: "recepción de seguridad" }, { term: "Parking", es: "estacionamiento" }],
    questions: [
      { q: "How many nights is the reservation?", options: ["Three", "Two", "Four", "One"], explain: "Del viernes 12 al lunes 15: tres noches." },
      { q: "What should Mr. Gómez do if he arrives very late?", options: ["Call the hotel", "Sleep in his car", "Pay ten dollars", "Arrive before 3 pm"], explain: "«If you arrive after midnight, please call us»." },
      { q: "What is NOT free?", options: ["Parking", "Breakfast", "The room key", "Check-in"], explain: "«Parking costs ten dollars per night»." },
    ],
  },
  {
    id: "gr-a2-2", topic: "general", level: "A2", kind: "Chat", title: "Weekend plans",
    paragraphs: [
      "Ana: Are you free on Saturday? There's a food festival in the main square.",
      "Ben: Sounds great! What time does it start?",
      "Ana: At noon, but I want to go a bit later, around two, because it's very crowded at the beginning.",
      "Ben: OK. Should I bring anything?",
      "Ana: Just some cash. Many food stands don't accept cards.",
    ],
    glossary: [{ term: "free", es: "libre, disponible" }, { term: "square", es: "plaza" }, { term: "crowded", es: "lleno de gente" }, { term: "cash", es: "efectivo" }, { term: "stands", es: "puestos" }],
    questions: [
      { q: "What event is on Saturday?", options: ["A food festival", "A concert", "A football match", "A market of clothes"], explain: "«There's a food festival in the main square»." },
      { q: "Why does Ana want to go at two?", options: ["It is very crowded at the start", "She works until two", "The festival starts at two", "Ben is busy at noon"], explain: "«because it's very crowded at the beginning»." },
      { q: "What should Ben bring?", options: ["Cash", "A credit card", "Food", "Nothing"], explain: "«Just some cash. Many food stands don't accept cards»." },
    ],
  },
  {
    id: "gr-b1-1", topic: "general", level: "B1", kind: "Artículo de ayuda", title: "Tips for a healthy sleep",
    paragraphs: [
      "Many adults don't get enough sleep, and it affects their mood, concentration and health. Experts recommend between seven and nine hours a night.",
      "To sleep better, try to go to bed at the same time every day, even at weekends. Avoid coffee after lunch and heavy meals late at night. Screens are another common problem: the light from phones keeps your brain awake, so put your phone away at least an hour before bed.",
    ],
    glossary: [{ term: "mood", es: "estado de ánimo" }, { term: "Avoid", es: "evita" }, { term: "heavy meals", es: "comidas pesadas" }, { term: "awake", es: "despierto" }, { term: "put your phone away", es: "guarda el teléfono" }],
    questions: [
      { q: "How many hours of sleep do experts recommend?", options: ["Seven to nine", "Five to six", "Ten to twelve", "Exactly eight"], explain: "«between seven and nine hours a night»." },
      { q: "Why should you avoid phones before bed?", options: ["The light keeps your brain awake", "They are expensive", "They make noise", "They use too much battery"], explain: "«the light from phones keeps your brain awake»." },
      { q: "What does the text say about weekends?", options: ["Keep the same bedtime", "Sleep as much as you want", "Drink coffee", "Go to bed later"], explain: "«go to bed at the same time every day, even at weekends»." },
    ],
  },
  {
    id: "gr-b1-2", topic: "general", level: "B1", kind: "Correo", title: "Complaint about an order",
    paragraphs: [
      "Hello, I ordered a blue sofa from your website three weeks ago. The delivery was supposed to arrive last Tuesday, but nobody came and nobody called me. I had taken the day off work to wait for it.",
      "I've tried calling your customer service twice, but I was on hold for more than thirty minutes both times. I would like to know when the sofa will be delivered, and I think some compensation would be fair. Regards, Julia Martín",
    ],
    glossary: [{ term: "delivery", es: "entrega" }, { term: "supposed to", es: "se suponía que" }, { term: "day off", es: "día libre" }, { term: "on hold", es: "en espera" }, { term: "compensation", es: "compensación" }],
    questions: [
      { q: "What is Julia's main problem?", options: ["The sofa was not delivered", "The sofa is the wrong colour", "The sofa is broken", "She was charged twice"], explain: "«nobody came and nobody called me»." },
      { q: "Why is she especially upset?", options: ["She took a day off to wait", "She paid extra for fast delivery", "The sofa was a gift", "She is moving house"], explain: "«I had taken the day off work to wait for it»." },
      { q: "What does she ask for?", options: ["A delivery date and compensation", "A refund only", "A different sofa", "To cancel her account"], explain: "Pregunta cuándo llegará y pide una compensación." },
    ],
  },
  {
    id: "gr-b2-1", topic: "general", level: "B2", kind: "Artículo de ayuda", title: "Working from home: pros and cons",
    paragraphs: [
      "Since the pandemic, millions of people have switched to remote or hybrid work. Supporters point out that skipping the daily commute saves time and money, and many employees report being more productive without office distractions.",
      "However, working from home is not without drawbacks. Some people struggle to separate their professional and personal lives, ending up answering emails late into the evening. Others miss the informal conversations with colleagues, which often spark new ideas and help newcomers learn.",
      "Most experts agree that a hybrid model, combining a few office days with remote work, offers the best of both worlds, provided that teams agree on clear rules for communication.",
    ],
    glossary: [{ term: "switched to", es: "se cambiaron a" }, { term: "commute", es: "trayecto al trabajo" }, { term: "drawbacks", es: "desventajas" }, { term: "struggle", es: "les cuesta, luchan" }, { term: "provided that", es: "siempre que" }],
    questions: [
      { q: "What is one advantage of remote work mentioned?", options: ["No daily commute", "Higher salaries", "Longer holidays", "Free equipment"], explain: "«skipping the daily commute saves time and money»." },
      { q: "Why do some people miss the office?", options: ["Informal conversations with colleagues", "The office coffee", "Faster internet", "Their manager"], explain: "«Others miss the informal conversations with colleagues»." },
      { q: "What do experts recommend?", options: ["A hybrid model with clear rules", "Always working from home", "Returning to the office full time", "Working only in the evening"], explain: "Un modelo híbrido, siempre que haya reglas claras de comunicación." },
    ],
  },
  {
    id: "gr-b2-2", topic: "general", level: "B2", kind: "Correo", title: "Renting a flat abroad",
    paragraphs: [
      "Hi Daniel, thanks for your interest in the flat. It's available from the 1st of next month. The rent is 900 euros a month, bills not included, and we ask for a deposit of two months' rent, which you'll get back when you move out, provided there's no damage.",
      "The flat is fully furnished and has just been redecorated. Pets aren't allowed, I'm afraid, as the building has strict rules. If you'd like to see it, I can arrange a video call this week, since I understand you're still living abroad. Best, Sophie",
    ],
    glossary: [{ term: "rent", es: "alquiler" }, { term: "bills", es: "servicios (luz, agua…)" }, { term: "deposit", es: "depósito, fianza" }, { term: "furnished", es: "amueblado" }, { term: "I'm afraid", es: "me temo que, lo siento" }],
    questions: [
      { q: "How much is the deposit?", options: ["1,800 euros", "900 euros", "450 euros", "There is no deposit"], explain: "Dos meses de alquiler: 2 × 900 = 1.800 euros." },
      { q: "When will Daniel get the deposit back?", options: ["When he moves out, if there is no damage", "After one month", "Never", "When he pays the bills"], explain: "«which you'll get back when you move out, provided there's no damage»." },
      { q: "Why does Sophie offer a video call?", options: ["Daniel is still living abroad", "The flat is not ready", "She is on holiday", "Daniel has a pet"], explain: "«since I understand you're still living abroad»." },
    ],
  },
  {
    id: "gr-c1-1", topic: "general", level: "C1", kind: "Artículo de ayuda", title: "The four-day work week",
    paragraphs: [
      "Trials of a four-day work week, in which employees keep their full salary while working fewer hours, have produced strikingly positive results. In several countries, participating companies reported that productivity held steady or even improved, while staff burnout dropped considerably.",
      "Critics, however, caution against drawing sweeping conclusions. Many of the firms involved were small, office-based businesses that volunteered precisely because they expected the scheme to suit them. Sectors such as healthcare or retail, where cover is needed every day, face far greater logistical hurdles.",
      "Even so, the trials have shifted the debate: the question is increasingly not whether working time can be reduced, but how, and for whom.",
    ],
    glossary: [{ term: "strikingly", es: "sorprendentemente" }, { term: "burnout", es: "agotamiento laboral" }, { term: "sweeping", es: "generalizadas, radicales" }, { term: "cover", es: "personal que cubre turnos" }, { term: "hurdles", es: "obstáculos" }],
    questions: [
      { q: "What happened to productivity in the trials?", options: ["It stayed the same or improved", "It fell sharply", "It was not measured", "It only improved in hospitals"], explain: "«productivity held steady or even improved»." },
      { q: "Why do critics urge caution?", options: ["The participating firms were not representative", "Salaries were reduced", "The trials lasted one day", "Employees disliked the scheme"], explain: "Las empresas eran pequeñas, de oficina, y se ofrecieron voluntarias: no son representativas." },
      { q: "How has the debate changed?", options: ["It now focuses on how and for whom to reduce hours", "It has ended completely", "It now opposes shorter weeks", "It is only about salaries"], explain: "«not whether working time can be reduced, but how, and for whom»." },
    ],
  },
  {
    id: "gr-c1-2", topic: "general", level: "C1", kind: "Correo", title: "Reference request",
    paragraphs: [
      "Dear Professor Allen, I hope this finds you well. I'm writing to ask whether you would be willing to act as a referee for my application to a master's programme in urban planning. Your seminar on sustainable cities was instrumental in shaping my interest in the field.",
      "The deadline for references is the 30th of this month. I fully appreciate how busy you must be, so please don't hesitate to say no if the timing doesn't suit you. Should you agree, I'd be happy to send you my CV and personal statement to make the process as painless as possible. Kind regards, Marta Ruiz",
    ],
    glossary: [{ term: "referee", es: "persona que da referencias" }, { term: "instrumental", es: "decisivo" }, { term: "deadline", es: "fecha límite" }, { term: "don't hesitate", es: "no dudes" }, { term: "painless", es: "sencillo, sin molestias" }],
    questions: [
      { q: "What is Marta asking for?", options: ["A reference for a master's application", "A job at the university", "Feedback on her thesis", "A place in his seminar"], explain: "Pide que sea su «referee» para un máster." },
      { q: "Why did she choose Professor Allen?", options: ["His seminar sparked her interest in the field", "He is the programme director", "He is a family friend", "He asked her to apply"], explain: "«Your seminar ... was instrumental in shaping my interest»." },
      { q: "What does \"Should you agree\" mean?", options: ["If you agree", "You must agree", "You agreed before", "Why do you agree"], explain: "«Should you…» al inicio es una forma formal de decir «If you…»." },
    ],
  },
];
