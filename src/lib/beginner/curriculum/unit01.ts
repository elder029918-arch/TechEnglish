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
  ]),
]);
