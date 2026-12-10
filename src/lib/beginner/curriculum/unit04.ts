import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 4;

export const unit04 = unit(U, "My school", "Útiles escolares, el salón de clases y las materias", "A1", [
  lesson(U, 1, "Mi mochila", [
    card("Para escribir", [item("book", "libro", "📖"), item("notebook", "cuaderno", "📓"), item("pencil", "lápiz", "✏️"), item("pen", "bolígrafo", "🖊️"), item("paper", "papel / hoja", "📄")], "Antes de un nombre usamos «a»: «a book», «a pen». Si empieza con vocal usamos «an»: «an eraser»."),
    card("Más cosas", [item("backpack", "mochila", "🎒"), item("ruler", "regla", "📏"), item("eraser", "borrador / goma", "⬜"), item("scissors", "tijeras", "✂️"), item("glue", "pegamento", "🧴")]),
  ], [
    pic("book", "📖", ["✏️", "🎒"], "libro"),
    pic("scissors", "✂️", ["🧴", "📓"], "tijeras"),
    pw("Cuaderno", "notebook", ["book", "paper"]),
    pe("backpack", "mochila", ["regla", "lápiz"]),
    fb("This is ___ book.", "a", ["an", "and"], "Antes de «book» (empieza con consonante) usamos «a».", "Este es un libro."),
    lt("book", "libro"),
    mp([["book", "libro"], ["pen", "bolígrafo"], ["eraser", "borrador"], ["glue", "pegamento"]]),
    ow("This is a book.", "Este es un libro"),
    sp("This is my notebook."),
    pic("ruler", "📏", ["🎒", "📄"], "regla"),
  ]),

  lesson(U, 2, "El salón de clases", [
    card("Personas y lugares", [item("school", "escuela / colegio", "🏫"), item("class", "clase", "👥"), item("teacher", "profesor / profesora", "🧑‍🏫"), item("student", "estudiante", "🧑‍🎓")]),
    card("En el salón", [item("desk", "pupitre / escritorio", "🗄️"), item("chair", "silla", "🪑"), item("door", "puerta", "🚪"), item("window", "ventana", "🪟"), item("board", "pizarra", "📋"), item("computer", "computadora", "💻")]),
  ], [
    pic("teacher", "🧑‍🏫", ["🧑‍🎓", "👶"], "profesor"),
    pic("door", "🚪", ["🪟", "💻"], "puerta"),
    pw("Escuela", "school", ["class", "door"]),
    pw("Ventana", "window", ["door", "board"]),
    pe("student", "estudiante", ["profesor", "clase"]),
    fb("This is a ___. It's blue.", "chair", ["door", "teacher"], "«A chair» es una silla. «A door» es una puerta.", "Esto es una silla. Es azul."),
    lt("window", "ventana"),
    mp([["teacher", "profesor"], ["student", "estudiante"], ["board", "pizarra"], ["desk", "pupitre"]]),
    ow("This is my class.", "Esta es mi clase"),
    sp("Hello, teacher!"),
  ]),

  lesson(U, 3, "¿Qué es esto?", [
    card("Preguntar", [item("What's this?", "¿qué es esto?", "❓"), item("What's that?", "¿qué es eso?", "👉"), item("What are these?", "¿qué son estos?", "❓❓"), item("These", "estos", "👇"), item("Those", "aquellos", "👉👉")], "«This» y «that» son para una cosa. «These» y «those» son para varias."),
    card("Plural", [item("books", "libros", "📖📖"), item("pencils", "lápices", "✏️✏️"), item("pens", "bolígrafos", "🖊️🖊️"), item("They're", "ellos son / son", "👥"), item("an", "un (antes de vocal)", "🅰️")], "Para el plural, agregamos «-s»: «book → books». «They're» es «They are»."),
  ], [
    fb("What's ___? It's a pen.", "this", ["these", "they're"], "Para una sola cosa cerca usamos «this».", "¿Qué es esto? Es un bolígrafo."),
    fb("What are ___? They're pencils.", "these", ["this", "it's"], "Para varias cosas cerca usamos «these».", "¿Qué son estos? Son lápices."),
    fb("It's ___ eraser.", "an", ["a", "and"], "Antes de una vocal (a, e, i, o, u) usamos «an».", "Es un borrador."),
    pic("pencils", "✏️✏️", ["✏️", "📖📖"], "lápices", "Dos o más cosas: agregamos «-s»."),
    pw("Son libros.", "They're books.", ["It's a book.", "They're pens."]),
    pe("What are those?", "¿Qué son esos?", ["¿Qué es esto?", "¿Cómo estás?"]),
    ow("They're my books.", "Son mis libros"),
    lt("pens", "bolígrafos"),
    mp([["What's this?", "¿Qué es esto?"], ["These", "Estos"], ["Those", "Aquellos"], ["books", "libros"]]),
    sp("What's this?"),
  ]),

  lesson(U, 4, "Materias", [
    card("Materias", [item("subject", "materia", "📚"), item("math", "matemáticas", "➕"), item("English", "inglés", "🔤"), item("science", "ciencias", "🔬"), item("art", "arte", "🎨"), item("music", "música", "🎵"), item("history", "historia", "📜"), item("gym", "educación física", "🏃")]),
    card("Mi favorita", [item("favorite", "favorito", "⭐"), item("homework", "tarea", "📝")], "Para decir tu materia preferida: «My favorite subject is math»."),
  ], [
    pic("art", "🎨", ["🎵", "🔬"], "arte"),
    pic("music", "🎵", ["🎨", "➕"], "música"),
    pw("Matemáticas", "math", ["art", "music"]),
    pe("favorite", "favorito", ["nuevo", "gracioso"]),
    fb("My favorite ___ is art.", "subject", ["teacher", "book"], "«Subject» significa «materia».", "Mi materia favorita es arte."),
    fb("What's your ___ subject?", "favorite", ["new", "small"], "«Favorite» significa «favorito».", "¿Cuál es tu materia favorita?"),
    lt("science", "ciencias"),
    mp([["math", "matemáticas"], ["gym", "educación física"], ["music", "música"], ["homework", "tarea"]]),
    ow("My favorite subject is music.", "Mi materia favorita es música"),
    sp("My favorite subject is English."),
  ]),

  lesson(U, 5, "Instrucciones de clase", [
    card("Acciones", [item("open", "abre", "📂"), item("close", "cierra", "📕"), item("write", "escribe", "✍️"), item("read", "lee", "👓")], "En inglés, las órdenes empiezan con el verbo: «Open your book» (Abre tu libro)."),
    card("Frases del profesor", [item("Raise your hand", "levanta la mano", "🙋"), item("Be quiet", "guarda silencio", "🤫"), item("Look at the board", "mira la pizarra", "📋"), item("Come here", "ven aquí", "👉")], "«Please» las vuelve más amables: «Be quiet, please»."),
  ], [
    pic("write", "✍️", ["👓", "🤫"], "escribe"),
    pic("Raise your hand", "🙋", ["🤫", "✍️"], "levanta la mano"),
    pw("Abre tu libro.", "Open your book.", ["Close your book.", "Read your book."]),
    pe("Be quiet, please.", "Guarda silencio, por favor.", ["Siéntate, por favor.", "Escucha, por favor."]),
    fb("___ your notebook, please.", "Open", ["Be", "Come"], "«Open your notebook» significa «Abre tu cuaderno».", "Abre tu cuaderno, por favor."),
    fb("Look at the ___.", "board", ["write", "quiet"], "«Look at the board» significa «Mira la pizarra».", "Mira la pizarra."),
    mp([["open", "abre"], ["close", "cierra"], ["read", "lee"], ["Come here", "Ven aquí"]]),
    ow("Raise your hand, please.", "Levanta la mano, por favor"),
    lt("write", "escribe"),
    sp("Open your book, please."),
  ]),

  lesson(U, 6, "Plurales y «How many»", [
    card("Más de uno", [item("chairs", "sillas", "🪑🪑"), item("desks", "pupitres", "🗄️🗄️"), item("backpacks", "mochilas", "🎒🎒"), item("students", "estudiantes", "🧑‍🎓🧑‍🎓"), item("windows", "ventanas", "🪟🪟"), item("rulers", "reglas", "📏📏"), item("erasers", "borradores", "⬜⬜"), item("classes", "clases", "👥👥")], "Casi siempre agregamos «-s». Si la palabra termina en «-s», agregamos «-es»: «class → classes»."),
    card("Contar", [item("How many…?", "¿cuántos…?", "🔢")], "Para preguntar cuántos hay: «How many books?». Respondes con un número: «Two books»."),
  ], [
    pic("desks", "🗄️🗄️", ["🗄️", "🪑🪑"], "pupitres"),
    pic("backpacks", "🎒🎒", ["🎒", "✏️✏️"], "mochilas"),
    pw("Dos sillas", "two chairs", ["one chair", "three chairs"]),
    pe("How many books?", "¿Cuántos libros?", ["¿Qué es esto?", "¿Cuántos años tienes?"]),
    fb("One book, two ___.", "books", ["book", "a book"], "Con dos o más cosas agregamos «-s»: «two books».", "Un libro, dos libros."),
    fb("How ___ pens? Four pens.", "many", ["old", "color"], "«How many…?» pregunta cuántos hay.", "¿Cuántos bolígrafos? Cuatro bolígrafos."),
    fb("One student, three ___.", "students", ["student", "a student"], "Con tres cosas usamos el plural: «three students».", "Un estudiante, tres estudiantes."),
    mp([["chairs", "sillas"], ["desks", "pupitres"], ["students", "estudiantes"], ["classes", "clases"]]),
    ow("How many desks?", "¿Cuántos pupitres?"),
    sp("How many books?"),
  ]),

  lesson(U, 7, "Repaso de la unidad 4", [
    card(
      "Recuerda",
      [item("What's this?", "¿qué es esto?", "❓"), item("What are these?", "¿qué son estos?", "❓❓"), item("Open your book.", "abre tu libro", "📂"), item("Raise your hand", "levanta la mano", "🙋"), item("How many…?", "¿cuántos…?", "🔢"), item("My favorite subject is", "mi materia favorita es", "⭐")],
      "Una cosa: «a book» y «This is». Varias cosas: «two books» y «These are».",
    ),
  ], [
    pic("scissors", "✂️", ["📏", "🖊️"], "tijeras"),
    pic("window", "🪟", ["🚪", "🗄️"], "ventana"),
    pw("Son lápices.", "They're pencils.", ["It's a pencil.", "They're pens."]),
    pe("Raise your hand.", "Levanta la mano.", ["Abre tu libro.", "Escribe en tu cuaderno."]),
    fb("What's ___? It's a ruler.", "this", ["these", "an"], "Para una sola cosa usamos «this».", "¿Qué es esto? Es una regla."),
    fb("My favorite ___ is science.", "subject", ["door", "board"], "«Subject» significa «materia».", "Mi materia favorita es ciencias."),
    fb("One backpack, two ___.", "backpacks", ["backpack", "a backpack"], "Con dos cosas usamos el plural: «two backpacks».", "Una mochila, dos mochilas."),
    mp([["close", "cierra"], ["write", "escribe"], ["classes", "clases"], ["math", "matemáticas"]]),
    ow("Open your notebook, please.", "Abre tu cuaderno, por favor"),
    ow("How many students?", "¿Cuántos estudiantes?"),
    sp("Look at the board, please."),
    sp("What's your favorite subject?"),
  ]),

  unitTest(U, "Prueba de la unidad 4", [
    pic("pencil", "✏️", ["📖", "✂️"], "lápiz"),
    pic("window", "🪟", ["🚪", "💻"], "ventana"),
    pw("Mochila", "backpack", ["notebook", "ruler"]),
    pw("Profesor", "teacher", ["student", "school"]),
    fb("It's ___ eraser.", "an", ["a", "and"], "Antes de una vocal usamos «an».", "Es un borrador."),
    fb("What are ___? They're pens.", "these", ["this", "it's"], "Para varias cosas cerca usamos «these».", "¿Qué son estos? Son bolígrafos."),
    fb("My favorite ___ is math.", "subject", ["teacher", "desk"], "«Subject» significa «materia».", "Mi materia favorita es matemáticas."),
    lt("notebook", "cuaderno"),
    mp([["board", "pizarra"], ["chair", "silla"], ["music", "música"], ["scissors", "tijeras"]]),
    ow("What's your favorite subject?", "¿Cuál es tu materia favorita?"),
    ow("They're my pencils.", "Son mis lápices"),
    sp("This is my school."),
    pw("Abre tu libro.", "Open your book.", ["Close your book.", "Read your book."]),
    pe("desks", "pupitres", ["sillas", "puertas"]),
    fb("One student, two ___.", "students", ["student", "a student"], "Con dos cosas usamos el plural: «two students».", "Un estudiante, dos estudiantes."),
  ]),
]);
