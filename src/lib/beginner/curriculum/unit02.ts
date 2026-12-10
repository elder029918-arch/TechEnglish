import { card, fb, item, lesson, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 2;

export const unit02 = unit(U, "Numbers and colors", "Números del 0 al 20, colores y tu edad", "Pre-A1", [
  lesson(U, 1, "Números del 0 al 10", [
    card("Del 0 al 5", [item("zero", "cero", "0️⃣"), item("one", "uno", "1️⃣"), item("two", "dos", "2️⃣"), item("three", "tres", "3️⃣"), item("four", "cuatro", "4️⃣"), item("five", "cinco", "5️⃣")], "Para contar en inglés: one, two, three, four, five."),
    card("Del 6 al 10", [item("six", "seis", "6️⃣"), item("seven", "siete", "7️⃣"), item("eight", "ocho", "8️⃣"), item("nine", "nueve", "9️⃣"), item("ten", "diez", "🔟")]),
  ], [
    pic("seven", "7️⃣", ["3️⃣", "9️⃣"], "siete"),
    pic("four", "4️⃣", ["8️⃣", "2️⃣"], "cuatro"),
    pic("ten", "🔟", ["5️⃣", "1️⃣"], "diez"),
    pw("Seis", "six", ["five", "seven"]),
    pe("nine", "nueve", ["ocho", "cinco"]),
    fb("One, two, ___, four.", "three", ["five", "six"], "Contamos en orden: one, two, three, four.", "Uno, dos, tres, cuatro."),
    fb("Five, six, ___, eight.", "seven", ["nine", "ten"], "Después de «six» viene «seven», y luego «eight».", "Cinco, seis, siete, ocho."),
    mp([["one", "uno"], ["five", "cinco"], ["nine", "nueve"], ["zero", "cero"]]),
    ow("One, two, three.", "Uno, dos, tres"),
    sp("One, two, three, four, five."),
  ]),

  lesson(U, 2, "Números del 11 al 20", [
    card("Del 11 al 15", [item("eleven", "once", "11"), item("twelve", "doce", "12"), item("thirteen", "trece", "13"), item("fourteen", "catorce", "14"), item("fifteen", "quince", "15")], "«Eleven» y «twelve» son especiales: hay que aprenderlos de memoria."),
    card("Del 16 al 20", [item("sixteen", "dieciséis", "16"), item("seventeen", "diecisiete", "17"), item("eighteen", "dieciocho", "18"), item("nineteen", "diecinueve", "19"), item("twenty", "veinte", "20")], "Los números del 13 al 19 terminan en «-teen»."),
  ], [
    pic("fifteen", "15", ["13", "18"], "quince"),
    pic("twenty", "20", ["12", "10"], "veinte"),
    pic("sixteen", "16", ["17", "11"], "dieciséis"),
    pw("Catorce", "fourteen", ["thirteen", "fifteen"]),
    pe("seventeen", "diecisiete", ["diecinueve", "dieciséis"]),
    fb("Eleven, twelve, ___.", "thirteen", ["fourteen", "fifteen"], "Después de «twelve» viene «thirteen».", "Once, doce, trece."),
    fb("Seventeen, eighteen, ___, twenty.", "nineteen", ["sixteen", "eleven"], "Después de «eighteen» viene «nineteen», y luego «twenty».", "Diecisiete, dieciocho, diecinueve, veinte."),
    mp([["eleven", "11"], ["thirteen", "13"], ["sixteen", "16"], ["twenty", "20"]]),
    ow("Eleven, twelve, thirteen.", "Once, doce, trece"),
    sp("Fifteen, sixteen, seventeen."),
  ]),

  lesson(U, 3, "Colores", [
    card("Los colores", [item("red", "rojo", "🔴"), item("blue", "azul", "🔵"), item("yellow", "amarillo", "🟡"), item("green", "verde", "🟢"), item("orange", "naranja", "🟠"), item("purple", "morado", "🟣"), item("pink", "rosado", "🌸"), item("black", "negro", "⚫")]),
    card("Más colores", [item("white", "blanco", "⚪"), item("brown", "café / marrón", "🟤")]),
    card("Preguntar el color", [item("color", "color", "🎨"), item("What color is it?", "¿de qué color es?", "❓")], "Respondes: «It's blue» (es azul). «It's» es la forma corta de «It is»."),
  ], [
    pic("red", "🔴", ["🔵", "🟢"], "rojo"),
    pic("yellow", "🟡", ["🟣", "⚫"], "amarillo"),
    pic("green", "🟢", ["🟠", "🔴"], "verde"),
    pw("Azul", "blue", ["black", "brown"]),
    pw("Rosado", "pink", ["purple", "white"]),
    pe("white", "blanco", ["negro", "marrón"]),
    fb("What ___ is it?", "color", ["name", "yes"], "«What color is it?» pregunta de qué color es algo.", "¿De qué color es?"),
    mp([["red", "rojo"], ["green", "verde"], ["black", "negro"], ["white", "blanco"]]),
    ow("What color is it?", "¿De qué color es?"),
    sp("It's blue."),
  ]),

  lesson(U, 4, "¿Cuántos años tienes?", [
    card(
      "Tu edad",
      [item("How old are you?", "¿cuántos años tienes?", "🎂"), item("years old", "años de edad", "📅"), item("age", "edad", "🔢"), item("old", "viejo / mayor", "🧓"), item("young", "joven", "🧒")],
      "Respondes: «I'm twelve» o «I'm twelve years old». En inglés se usa «ser» (I'm), no «tener».",
    ),
    card("Cumpleaños", [item("birthday", "cumpleaños", "🎂"), item("Happy birthday!", "¡feliz cumpleaños!", "🎉"), item("today", "hoy", "📆"), item("Me too", "yo también", "🙋"), item("Wow!", "¡guau!", "🤩")]),
  ], [
    pw("¿Cuántos años tienes?", "How old are you?", ["What's your name?", "How are you?"]),
    pe("Happy birthday!", "¡Feliz cumpleaños!", ["¡Buenos días!", "¡Gracias!"]),
    pic("birthday", "🎂", ["🚪", "👂"], "cumpleaños"),
    pic("old", "🧓", ["🧒", "🎂"], "viejo, mayor"),
    fb("How ___ are you?", "old", ["young", "name"], "«How old are you?» significa «¿Cuántos años tienes?».", "¿Cuántos años tienes?"),
    fb("I'm twelve ___ old.", "years", ["name", "birthday"], "Decimos «twelve years old»: doce años de edad.", "Tengo doce años."),
    fb("___ birthday, Mia!", "Happy", ["Sorry", "Good"], "«Happy birthday» es lo que se dice en un cumpleaños.", "¡Feliz cumpleaños, Mia!"),
    ow("I'm twelve years old.", "Tengo doce años"),
    mp([["old", "viejo"], ["young", "joven"], ["birthday", "cumpleaños"], ["today", "hoy"]]),
    sp("I'm twelve years old."),
  ]),

  lesson(U, 5, "Las decenas", [
    card("De diez en diez", [item("thirty", "treinta", "30"), item("forty", "cuarenta", "40"), item("fifty", "cincuenta", "50"), item("sixty", "sesenta", "60"), item("seventy", "setenta", "70"), item("eighty", "ochenta", "80"), item("ninety", "noventa", "90")], "Las decenas terminan en «-ty»: thirty, forty, fifty… No las confundas con «-teen»: «sixteen» es 16 y «sixty» es 60."),
    card("Más números", [item("twenty-one", "veintiuno", "21"), item("one hundred", "cien", "💯")], "Del 21 en adelante unimos la decena y el número con una raya: twenty-one, thirty-two."),
  ], [
    pic("thirty", "30", ["13", "40"], "treinta"),
    pic("seventy", "70", ["17", "60"], "setenta"),
    pw("Cincuenta", "fifty", ["fifteen", "forty"], "«Fifty» termina en «-ty»; «fifteen» termina en «-teen»."),
    pe("ninety", "noventa", ["nueve", "ochenta"]),
    fb("Ten, twenty, ___, forty.", "thirty", ["fifty", "sixty"], "Contamos de diez en diez: ten, twenty, thirty, forty.", "Diez, veinte, treinta, cuarenta."),
    fb("Fifty, sixty, ___, eighty.", "seventy", ["seventeen", "ninety"], "Después de «sixty» viene «seventy».", "Cincuenta, sesenta, setenta, ochenta."),
    mp([["thirty", "30"], ["forty", "40"], ["eighty", "80"], ["one hundred", "100"]]),
    ow("Fifty, sixty, seventy.", "Cincuenta, sesenta, setenta"),
    sp("Ten, twenty, thirty, forty."),
    sp("Wow! One hundred!"),
  ]),

  lesson(U, 6, "Formas y más colores", [
    card("Las formas", [item("circle", "círculo", "⭕"), item("square", "cuadrado", "🔲"), item("triangle", "triángulo", "🔺"), item("star", "estrella", "⭐"), item("heart", "corazón", "❤️"), item("shape", "forma", "🔶")], "Para preguntar por una forma: «What shape is it?». Respondes: «It's a circle»."),
    card("Más colores", [item("gray", "gris", "☁️"), item("gold", "dorado", "🥇"), item("light blue", "azul claro", "💧"), item("dark blue", "azul oscuro", "🌊")], "«Light» es claro y «dark» es oscuro: «light blue» y «dark blue»."),
  ], [
    pic("star", "⭐", ["⭕", "🔺"], "estrella"),
    pw("Círculo", "circle", ["square", "star"]),
    pe("heart", "corazón", ["estrella", "triángulo"]),
    fb("What ___ is it? It's a circle.", "shape", ["color", "name"], "«Shape» es la forma. «What shape is it?» significa «¿Qué forma es?».", "¿Qué forma es? Es un círculo."),
    fb("The star is ___.", "gold", ["square", "triangle"], "«Gold» es dorado, un color. «Square» y «triangle» son formas.", "La estrella es dorada."),
    pw("Azul claro", "light blue", ["dark blue", "gray"]),
    mp([["circle", "círculo"], ["square", "cuadrado"], ["gold", "dorado"], ["gray", "gris"]]),
    ow("It's a red triangle.", "Es un triángulo rojo", "En inglés el color va antes de la forma."),
    sp("What shape is it?"),
    sp("It's a gold star."),
  ]),

  lesson(U, 7, "Repaso de la unidad 2", [
    card(
      "Recuerda",
      [item("How old are you?", "¿cuántos años tienes?", "🎂"), item("I'm twelve years old.", "tengo doce años", "🧒"), item("What color is it?", "¿de qué color es?", "🎨"), item("What shape is it?", "¿qué forma es?", "🔶"), item("Happy birthday!", "¡feliz cumpleaños!", "🎉"), item("one hundred", "cien", "💯")],
      "Para la edad usamos «I'm» (soy), no «tener»: «I'm twelve». Las decenas terminan en «-ty» (sixty) y los números como sixteen en «-teen».",
    ),
  ], [
    pic("sixteen", "16", ["13", "60"], "dieciséis", "Termina en «-teen»; «sixty» (60) termina en «-ty»."),
    pic("purple", "🟣", ["🟠", "⚫"], "morado"),
    pw("Cuarenta", "forty", ["fourteen", "four"]),
    pe("What shape is it?", "¿Qué forma es?", ["¿De qué color es?", "¿Cuántos años tienes?"]),
    fb("How ___ are you?", "old", ["young", "color"], "«How old are you?» significa «¿Cuántos años tienes?».", "¿Cuántos años tienes?"),
    fb("It's a ___ circle.", "pink", ["ten", "happy"], "«Pink» es un color: «a pink circle» es «un círculo rosado».", "Es un círculo rosado."),
    fb("Happy ___, Sam!", "birthday", ["circle", "color"], "«Happy birthday» es lo que se dice en un cumpleaños.", "¡Feliz cumpleaños, Sam!"),
    mp([["seventy", "70"], ["eighteen", "18"], ["star", "estrella"], ["heart", "corazón"]]),
    ow("What color is the star?", "¿De qué color es la estrella?"),
    ow("It's a light blue triangle.", "Es un triángulo azul claro"),
    sp("How old are you? I'm twelve."),
    sp("It's a gold star."),
  ]),

  unitTest(U, "Prueba de la unidad 2", [
    pic("nine", "9️⃣", ["6️⃣", "3️⃣"], "nueve"),
    pic("twenty", "20", ["12", "10"], "veinte"),
    pic("blue", "🔵", ["🔴", "🟡"], "azul"),
    pw("Quince", "fifteen", ["fourteen", "sixteen"]),
    pw("Verde", "green", ["brown", "black"]),
    pe("thirteen", "trece", ["tres", "treinta"]),
    fb("Seven, eight, ___, ten.", "nine", ["six", "eleven"], "Después de «eight» viene «nine».", "Siete, ocho, nueve, diez."),
    fb("What ___ is it?", "color", ["name", "old"], "«What color is it?» pregunta el color.", "¿De qué color es?"),
    fb("I'm thirteen ___ old.", "years", ["name", "color"], "Decimos «thirteen years old»: trece años de edad.", "Tengo trece años."),
    mp([["pink", "rosado"], ["brown", "marrón"], ["purple", "morado"], ["yellow", "amarillo"]]),
    ow("I'm fifteen years old.", "Tengo quince años"),
    sp("How old are you?"),
    pic("circle", "⭕", ["🔺", "⭐"], "círculo"),
    pw("Sesenta", "sixty", ["sixteen", "seventy"]),
    fb("What ___ is it? It's a square.", "shape", ["color", "old"], "«What shape is it?» pregunta por la forma.", "¿Qué forma es? Es un cuadrado."),
  ]),
]);
