import { card, fb, item, lesson, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 3;

export const unit03 = unit(U, "My family", "Tu familia y cómo son las personas", "Pre-A1", [
  lesson(U, 1, "Mi familia", [
    card("La familia", [item("family", "familia", "👪"), item("mom", "mamá", "👩"), item("dad", "papá", "👨"), item("brother", "hermano", "👦"), item("sister", "hermana", "👧"), item("grandma", "abuela", "👵"), item("grandpa", "abuelo", "👴"), item("baby", "bebé", "👶")], "En Estados Unidos se dice «mom» y «dad» para mamá y papá."),
  ], [
    pic("sister", "👧", ["👦", "👵"], "hermana"),
    pic("grandpa", "👴", ["👨", "👶"], "abuelo"),
    pic("baby", "👶", ["👵", "👧"], "bebé"),
    pw("Mamá", "mom", ["dad", "sister"]),
    pw("Hermano", "brother", ["baby", "grandpa"]),
    pe("family", "familia", ["abuela", "bebé"]),
    fb("My mom and ___ are happy.", "dad", ["family", "baby"], "«My mom and dad» significa «mi mamá y mi papá».", "Mi mamá y mi papá están felices."),
    mp([["mom", "mamá"], ["dad", "papá"], ["sister", "hermana"], ["grandma", "abuela"]]),
    ow("My family is happy.", "Mi familia está feliz"),
    sp("This is my family."),
  ]),

  lesson(U, 2, "Más personas", [
    card("Personas", [item("friend", "amigo / amiga", "🧑‍🤝‍🧑"), item("boy", "niño", "🧒"), item("girl", "niña", "👧"), item("man", "hombre", "👨"), item("woman", "mujer", "👩")]),
    card("Más familia", [item("aunt", "tía", "👩‍🦱"), item("uncle", "tío", "👨‍🦱"), item("cousin", "primo / prima", "🧑"), item("Who is this?", "¿quién es?", "🤔")], "«Who» pregunta por una persona: «Who is this?» (¿Quién es?)."),
  ], [
    pic("man", "👨", ["👩", "👶"], "hombre"),
    pic("woman", "👩", ["👨", "👴"], "mujer"),
    pic("friend", "🧑‍🤝‍🧑", ["👪", "👶"], "amigo"),
    pw("Niña", "girl", ["boy", "woman"]),
    pe("cousin", "primo / prima", ["tío", "amigo"]),
    fb("Who ___ this?", "is", ["am", "are"], "Con «this» se usa «is»: «Who is this?».", "¿Quién es este?"),
    fb("This is my ___, Tom.", "uncle", ["girl", "woman"], "«My uncle» significa «mi tío».", "Este es mi tío, Tom."),
    mp([["friend", "amigo"], ["aunt", "tía"], ["boy", "niño"], ["woman", "mujer"]]),
    ow("Who is this?", "¿Quién es este?"),
    sp("This is my friend."),
  ]),

  lesson(U, 3, "Él y ella", [
    card(
      "He y she",
      [item("He's", "él es", "👨"), item("She's", "ella es", "👩"), item("his", "su (de él)", "👈"), item("her", "su (de ella)", "👉"), item("isn't", "no es", "🚫")],
      "«He is» se acorta a «He's» y «She is» a «She's». «His» es de un chico (his dad) y «her» es de una chica (her dad). «Isn't» es «is not».",
    ),
    card("Preguntas y respuestas", [item("Is he your brother?", "¿es tu hermano?", "👦"), item("Is she your sister?", "¿es tu hermana?", "👧"), item("Yes, he is.", "sí, lo es", "✅"), item("No, she isn't.", "no, no lo es", "❌")], "Para preguntar, ponemos «Is» al inicio: «Is she your sister?»."),
  ], [
    fb("___ is my brother.", "He", ["She", "You"], "Para un chico usamos «he».", "Él es mi hermano."),
    fb("She ___ my sister.", "is", ["am", "are"], "Con «she» se usa «is».", "Ella es mi hermana."),
    fb("Leo is a boy. ___ sister is Ana.", "His", ["Her", "He's"], "Leo es un chico, así que usamos «his» (su, de él).", "Leo es un niño. Su hermana es Ana."),
    fb("Mia is a girl. ___ brother is Leo.", "Her", ["His", "She's"], "Mia es una chica, así que usamos «her» (su, de ella).", "Mia es una niña. Su hermano es Leo."),
    pe("She's my sister.", "Ella es mi hermana.", ["Él es mi hermano.", "Ella es mi mamá."]),
    ow("He's my brother.", "Él es mi hermano"),
    ow("Is she your sister?", "¿Ella es tu hermana?"),
    mp([["his", "su (de él)"], ["her", "su (de ella)"], ["isn't", "no es"], ["She's", "Ella es"]]),
    pw("Él es mi amigo.", "He's my friend.", ["She's my friend.", "He's my uncle."]),
    sp("He's my brother."),
  ]),

  lesson(U, 4, "Cómo son", [
    card("Describir", [item("tall", "alto", "🦒"), item("short", "bajo / corto", "📏"), item("big", "grande", "🐘"), item("small", "pequeño", "🐜"), item("new", "nuevo", "🆕")], "En inglés el adjetivo va antes del nombre: «my new friend»."),
    card("Personalidad", [item("nice", "amable", "😊"), item("funny", "gracioso", "🤣"), item("cool", "genial", "😎"), item("very", "muy", "💯")], "«Very» refuerza la palabra: «very funny» (muy gracioso)."),
  ], [
    pic("big", "🐘", ["🐜", "🐭"], "grande"),
    pic("small", "🐜", ["🐘", "🦒"], "pequeño"),
    pw("Alto", "tall", ["short", "small"]),
    pw("Nuevo", "new", ["nice", "big"]),
    pe("funny", "gracioso", ["amable", "pequeño"]),
    fb("My dad is tall. My mom is ___.", "short", ["new", "funny"], "«Short» es lo contrario de «tall».", "Mi papá es alto. Mi mamá es baja."),
    fb("This is my ___ friend, Ana.", "new", ["big", "tall"], "«My new friend» significa «mi nueva amiga».", "Esta es mi nueva amiga, Ana."),
    mp([["nice", "amable"], ["cool", "genial"], ["funny", "gracioso"], ["very", "muy"]]),
    ow("She is very funny.", "Ella es muy graciosa"),
    sp("My brother is tall."),
  ]),

  unitTest(U, "Prueba de la unidad 3", [
    pic("grandma", "👵", ["👨", "👶"], "abuela"),
    pw("Hermana", "sister", ["brother", "aunt"]),
    pw("Tío", "uncle", ["aunt", "dad"]),
    pe("woman", "mujer", ["niña", "abuela"]),
    fb("She ___ my mom.", "is", ["am", "are"], "Con «she» se usa «is».", "Ella es mi mamá."),
    fb("Ana is a girl. ___ brother is Sam.", "Her", ["His", "She's"], "Ana es una chica, así que usamos «her».", "Ana es una niña. Su hermano es Sam."),
    fb("Who ___ this?", "is", ["are", "am"], "Con «this» se usa «is».", "¿Quién es este?"),
    mp([["tall", "alto"], ["short", "bajo"], ["big", "grande"], ["small", "pequeño"]]),
    ow("This is my new friend.", "Este es mi nuevo amigo"),
    ow("She isn't my sister.", "Ella no es mi hermana"),
    sp("He's my dad."),
  ]),
]);
