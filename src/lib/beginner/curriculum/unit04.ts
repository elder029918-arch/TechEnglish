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
  ]),
]);
