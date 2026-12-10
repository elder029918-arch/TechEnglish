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
  ]),
]);
