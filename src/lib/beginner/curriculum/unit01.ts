import { card, fb, item, lesson, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 1;

export const unit01 = unit(U, "Hello!", "Saludos, despedidas y tu nombre", "Pre-A1", [
  lesson(U, 1, "Saludos y despedidas", [
    card(
      "Para saludar",
      [item("Hello", "hola", "👋"), item("Hi", "hola (más informal)", "🙂"), item("Good morning", "buenos días", "🌅"), item("Good afternoon", "buenas tardes", "☀️"), item("Good evening", "buenas noches (al llegar o encontrarte con alguien)", "🌆")],
      "«Hello» y «Hi» sirven a cualquier hora. Con «Good» decimos la parte del día: «morning» (mañana), «afternoon» (tarde) y «evening» (noche, cuando saludas).",
    ),
    card(
      "Para despedirte",
      [item("Good night", "buenas noches (para irte a dormir)", "🌙"), item("Goodbye", "adiós", "🚪"), item("Bye", "chao", "🙋"), item("See you", "nos vemos", "👀")],
      "«Goodbye» es adiós. «Bye» y «See you» son más cortos y amistosos. «Good night» se dice antes de dormir.",
    ),
  ], [
    pic("Good morning", "🌅", ["🌙", "🙋"], "buenos días", "Se dice por la mañana, cuando sale el sol."),
    pic("Good night", "🌙", ["🌅", "👀"], "buenas noches", "Se dice al despedirte para dormir."),
    pic("Goodbye", "🚪", ["🌅", "🌙"], "adiós"),
    pw("Hola", "Hello", ["Goodbye", "Good night"]),
    pw("Buenas tardes", "Good afternoon", ["Good morning", "Good night"], "«Afternoon» es la tarde."),
    pe("Bye", "chao", ["hola", "buenos días"]),
    fb("Good ___!", "morning", ["night", "afternoon"], "Por la mañana decimos «Good morning».", "Buenos días"),
    mp([["Hello", "Hola"], ["Goodbye", "Adiós"], ["Good night", "Buenas noches"], ["See you", "Nos vemos"]]),
    ow("Hello, good morning!", "Hola, buenos días", "Primero el saludo corto y luego la parte del día."),
    sp("Hello, good morning!"),
  ]),

  lesson(U, 2, "Tu nombre", [
    card(
      "Presentarte",
      [item("I'm", "yo soy / me llamo", "😀"), item("My name is", "mi nombre es", "📛"), item("name", "nombre", "🏷️")],
      "Para decir tu nombre: «I'm Sam» o «My name is Sam». «I'm» es la forma corta de «I am» (yo soy).",
    ),
    card(
      "Conocer a alguien",
      [item("What's your name?", "¿cómo te llamas?", "❓"), item("Nice to meet you", "mucho gusto", "🤝"), item("too", "también", "➕"), item("yes", "sí", "✅"), item("no", "no", "❌"), item("Welcome", "bienvenido", "🎉")],
      "«What's» es la forma corta de «What is». Para responder «Nice to meet you» decimos: «Nice to meet you, too».",
    ),
  ], [
    pe("What's your name?", "¿Cómo te llamas?", ["¿Cuántos años tienes?", "¿Cómo estás?"]),
    pw("Mucho gusto", "Nice to meet you", ["Good night", "What's your name?"]),
    fb("My ___ is Sam.", "name", ["Hello", "nice"], "Para decir tu nombre usamos «My name is…».", "Mi nombre es Sam."),
    fb("Hi, ___ Ana.", "I'm", ["Hello", "name"], "«I'm Ana» significa «Soy Ana».", "Hola, soy Ana."),
    ow("My name is Leo.", "Mi nombre es Leo"),
    ow("Nice to meet you, too.", "Mucho gusto también"),
    mp([["I'm", "Yo soy"], ["name", "nombre"], ["yes", "sí"], ["Welcome", "Bienvenido"]]),
    pic("yes", "✅", ["❌", "🏷️", "🎉"], "sí"),
    sp("What's your name?"),
    sp("Nice to meet you, too."),
  ]),

  lesson(U, 3, "¿Cómo estás?", [
    card(
      "Preguntar y responder",
      [item("How are you?", "¿cómo estás?", "💬"), item("fine", "bien", "🙂"), item("Thanks", "gracias", "🙏"), item("And you?", "¿y tú?", "🙋")],
      "Responde así: «I'm fine, thanks. And you?». «Thanks» es una forma corta de dar las gracias.",
    ),
    card("Cómo te sientes", [item("happy", "feliz", "😊"), item("sad", "triste", "😢"), item("tired", "cansado", "😴"), item("great", "genial", "😄"), item("OK", "más o menos bien", "👌")]),
  ], [
    pic("happy", "😊", ["😢", "😴"], "feliz"),
    pic("tired", "😴", ["😊", "😢"], "cansado"),
    pw("¿Cómo estás?", "How are you?", ["What's your name?", "And you?"]),
    pe("And you?", "¿Y tú?", ["¿Cómo te llamas?", "¿Cómo estás?"]),
    fb("How ___ you?", "are", ["is", "am"], "Con «you» se usa «are»: «How are you?».", "¿Cómo estás?"),
    fb("I ___ tired.", "am", ["is", "are"], "Con «I» se usa «am»: «I am» se dice «I'm».", "Estoy cansado."),
    mp([["happy", "feliz"], ["sad", "triste"], ["tired", "cansado"], ["fine", "bien"]]),
    ow("I'm fine, thanks.", "Estoy bien, gracias"),
    ow("How are you?", "¿Cómo estás?"),
    sp("I'm fine, thanks."),
  ]),

  lesson(U, 4, "Por favor y gracias", [
    card(
      "Ser amable",
      [item("please", "por favor", "🙏"), item("Thank you", "gracias", "😊"), item("You're welcome", "de nada", "🤗"), item("Sorry", "perdón", "😔"), item("Excuse me", "disculpa / con permiso", "🙋‍♂️")],
      "«Thank you» se contesta con «You're welcome». «Sorry» es para pedir perdón y «Excuse me» para llamar la atención con educación.",
    ),
    card("En la clase", [item("Listen", "escucha", "👂"), item("Look", "mira", "👀"), item("Repeat", "repite", "🔁"), item("Sit down", "siéntate", "🪑"), item("Stand up", "ponte de pie", "🧍")]),
  ], [
    pic("Sit down", "🪑", ["🧍", "👂"], "siéntate"),
    pic("Listen", "👂", ["👀", "🧍"], "escucha"),
    pw("Por favor", "please", ["sorry", "hello"]),
    pe("You're welcome", "de nada", ["perdón", "por favor"], "Es la respuesta cuando alguien te dice «Thank you»."),
    fb("Sam: Thank you! Ana: You're ___.", "welcome", ["sorry", "please"], "Cuando te dan las gracias respondes «You're welcome».", "— Gracias. — De nada."),
    fb("___ me, what's your name?", "Excuse", ["Sorry", "Thank"], "«Excuse me» se usa para llamar la atención con educación.", "Disculpa, ¿cómo te llamas?"),
    mp([["Sit down", "Siéntate"], ["Stand up", "Ponte de pie"], ["Repeat", "Repite"], ["Sorry", "Perdón"]]),
    ow("Please, sit down.", "Por favor, siéntate"),
    ow("Thank you, Ana.", "Gracias, Ana"),
    sp("Thank you!"),
  ]),

  lesson(U, 5, "Presentar a alguien", [
    card(
      "Presentar a un amigo",
      [item("This is", "este es / esta es", "👉"), item("friend", "amigo / amiga", "🧑‍🤝‍🧑"), item("classmate", "compañero de clase", "🧑‍🎓"), item("Meet", "conoce a", "🤝")],
      "Para presentar a alguien: «This is my friend, Leo» (Este es mi amigo, Leo). Con «Meet» dices «Conoce a…»: «Meet my friend».",
    ),
    card("Al llegar", [item("everyone", "todos", "👥"), item("Come in", "pasa / pasen", "🚪"), item("Good to see you", "qué bueno verte", "😃")], "«Everyone» es «todos»: «Hello, everyone!» se dice para saludar a un grupo."),
  ], [
    pic("classmate", "🧑‍🎓", ["👥", "🚪"], "compañero de clase"),
    pic("Come in", "🚪", ["🧑‍🎓", "👥"], "pasa"),
    pw("Este es mi amigo.", "This is my friend.", ["This is my classmate.", "Meet my friend."]),
    pe("Meet my friend, Ana.", "Conoce a mi amiga, Ana.", ["Este es mi amigo, Ana.", "Hola, soy Ana."]),
    fb("___ is my friend, Leo.", "This", ["Meet", "Hello"], "Para presentar a alguien decimos «This is…».", "Este es mi amigo, Leo."),
    fb("Hello, ___! I'm Sam.", "everyone", ["please", "sorry"], "«Hello, everyone!» significa «¡Hola a todos!».", "¡Hola a todos! Soy Sam."),
    mp([["classmate", "compañero de clase"], ["Meet", "Conoce a"], ["Come in", "Pasa"], ["everyone", "todos"]]),
    ow("This is my classmate, Mia.", "Esta es mi compañera de clase, Mia"),
    sp("This is my friend, Leo."),
    sp("Good to see you."),
  ]),

  lesson(U, 6, "El abecedario", [
    card("Las letras", [item("A, B, C, D, E", "las letras A a E", "🔤"), item("F, G, H, I, J", "las letras F a J", "🔤"), item("K, L, M, N, O", "las letras K a O", "🔤"), item("P, Q, R, S, T", "las letras P a T", "🔤"), item("U, V, W, X, Y, Z", "las letras U a Z", "🔤")], "El abecedario en inglés tiene 26 letras. Escucha cada grupo: las letras se pronuncian distinto que en español."),
    card("Deletrear", [item("alphabet", "abecedario", "🔠"), item("letter", "letra", "✉️"), item("spell", "deletrear", "✍️"), item("How do you spell it?", "¿cómo se deletrea?", "❓"), item("again", "otra vez", "🔁")], "Para pedir que deletreen una palabra: «How do you spell it?». Y si no entendiste, di «Again, please»."),
  ], [
    pic("alphabet", "🔠", ["🔁", "❓"], "abecedario"),
    pw("Deletrear", "spell", ["repeat", "listen"]),
    pe("How do you spell it?", "¿Cómo se deletrea?", ["¿Cómo estás?", "¿Cómo te llamas?"]),
    fb("How do you ___ your name?", "spell", ["listen", "meet"], "«How do you spell your name?» significa «¿Cómo se deletrea tu nombre?».", "¿Cómo se deletrea tu nombre?"),
    fb("A is a ___.", "letter", ["friend", "name"], "«A» es una letra: «letter».", "A es una letra."),
    mp([["alphabet", "abecedario"], ["letter", "letra"], ["spell", "deletrear"], ["again", "otra vez"]]),
    ow("Again, please.", "Otra vez, por favor"),
    ow("How do you spell it?", "¿Cómo se deletrea?"),
    sp("How do you spell it?"),
    sp("Again, please."),
  ]),

  lesson(U, 7, "Repaso de la unidad 1", [
    card(
      "Recuerda",
      [item("Good morning", "buenos días", "🌅"), item("What's your name?", "¿cómo te llamas?", "❓"), item("Nice to meet you", "mucho gusto", "🤝"), item("How are you?", "¿cómo estás?", "💬"), item("This is", "este es / esta es", "👉"), item("How do you spell it?", "¿cómo se deletrea?", "✍️")],
      "Con estas frases ya puedes saludar, presentarte y presentar a un amigo.",
    ),
  ], [
    pic("Good afternoon", "☀️", ["🌙", "🌅"], "buenas tardes"),
    pw("¿Cómo te llamas?", "What's your name?", ["How are you?", "Nice to meet you"]),
    pe("This is my classmate.", "Esta es mi compañera de clase.", ["Esta es mi amiga.", "Conoce a mi amiga."]),
    pe("Good to see you.", "Qué bueno verte.", ["Nos vemos.", "Mucho gusto."]),
    fb("Nice to ___ you, Ana.", "meet", ["spell", "repeat"], "«Nice to meet you» significa «mucho gusto».", "Mucho gusto, Ana."),
    fb("How do you ___ it?", "spell", ["meet", "please"], "«How do you spell it?» significa «¿cómo se deletrea?».", "¿Cómo se deletrea?"),
    fb("I ___ happy.", "am", ["is", "are"], "Con «I» se usa «am».", "Estoy feliz."),
    ow("Good afternoon, everyone.", "Buenas tardes a todos"),
    ow("This is my friend, Mia.", "Esta es mi amiga, Mia"),
    mp([["Meet", "Conoce a"], ["alphabet", "abecedario"], ["Come in", "Pasa"], ["Thanks", "Gracias"]]),
    sp("Hi, I'm Sam. Nice to meet you!"),
    sp("This is my friend, Ana."),
  ]),

  unitTest(U, "Prueba de la unidad 1", [
    pic("tired", "😴", ["😊", "😢"], "cansado"),
    pic("Stand up", "🧍", ["🪑", "👂"], "ponte de pie"),
    pw("Adiós", "Goodbye", ["Hello", "Good evening"]),
    pw("¿Cómo te llamas?", "What's your name?", ["How are you?", "And you?"]),
    pe("Nice to meet you", "mucho gusto", ["de nada", "buenas tardes"]),
    fb("My ___ is Mia.", "name", ["happy", "sorry"], "Para decir tu nombre usamos «My name is…».", "Mi nombre es Mia."),
    fb("How ___ you?", "are", ["am", "is"], "Con «you» se usa «are».", "¿Cómo estás?"),
    fb("I ___ fine, thanks.", "am", ["is", "are"], "Con «I» se usa «am».", "Estoy bien, gracias."),
    ow("Hello, I'm Sam.", "Hola, soy Sam"),
    mp([["Please", "Por favor"], ["Sorry", "Perdón"], ["Thank you", "Gracias"], ["Bye", "Chao"]]),
    sp("Hello, my name is Ana."),
    pe("everyone", "todos", ["amigo", "nombre"]),
    fb("___ is my classmate, Leo.", "This", ["Meet", "Sorry"], "Para presentar a alguien decimos «This is…».", "Este es mi compañero de clase, Leo."),
    ow("How do you spell it?", "¿Cómo se deletrea?"),
  ]),
]);
