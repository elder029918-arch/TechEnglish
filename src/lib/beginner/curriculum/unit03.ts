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

  lesson(U, 5, "Mis amigos", [
    card("Amigos y vecinos", [item("best friend", "mejor amigo / amiga", "👯"), item("neighbor", "vecino / vecina", "🏘️"), item("teammate", "compañero de equipo", "⚽"), item("together", "juntos", "🤝"), item("friends", "amigos", "👫")], "«Best» es «el mejor»: «my best friend» es mi mejor amigo. Con varios amigos se agrega una «s»: «friends»."),
    card("Su nombre es…", [item("His name is", "su nombre es (de él)", "👦"), item("Her name is", "su nombre es (de ella)", "👧"), item("We're", "nosotros somos", "🙌"), item("They're", "ellos son", "👥")], "«We're» es «we are» (nosotros somos) y «They're» es «they are» (ellos o ellas son)."),
  ], [
    pic("teammate", "⚽", ["🏘️", "👯"], "compañero de equipo"),
    pw("Mi mejor amigo", "my best friend", ["my new friend", "my nice neighbor"]),
    pe("His name is Ben.", "Él se llama Ben.", ["Ella se llama Ben.", "Mi nombre es Ben."]),
    fb("___ name is Lucy. She is my best friend.", "Her", ["His", "We're"], "Lucy es una chica, así que usamos «her» (su, de ella).", "Su nombre es Lucy. Ella es mi mejor amiga."),
    fb("This is my neighbor, Tom. ___ is very nice.", "He", ["She", "They"], "Tom es un chico, así que usamos «he».", "Este es mi vecino, Tom. Él es muy amable."),
    fb("Ana and Mia are my friends. ___ very funny.", "They're", ["We're", "He's"], "Hablamos de dos personas, así que usamos «they're» (ellas son).", "Ana y Mia son mis amigas. Ellas son muy graciosas."),
    mp([["neighbor", "vecino"], ["teammate", "compañero de equipo"], ["together", "juntos"], ["best friend", "mejor amigo"]]),
    ow("We're best friends.", "Somos mejores amigos"),
    ow("His name is Leo.", "Él se llama Leo"),
    sp("We're best friends."),
  ]),

  lesson(U, 6, "Emociones", [
    card("Cómo me siento", [item("angry", "enojado", "😠"), item("scared", "asustado", "😨"), item("excited", "emocionado", "🤩"), item("bored", "aburrido", "🥱"), item("nervous", "nervioso", "😬"), item("sick", "enfermo", "🤒")], "Ya sabes «happy», «sad» y «tired». Ahora puedes decir muchas más emociones."),
    card("Hablar de emociones", [item("I feel", "me siento", "🫶"), item("How do you feel?", "¿cómo te sientes?", "💬")], "«I feel excited» significa «Me siento emocionado». Es otra forma de decir cómo estás."),
  ], [
    pic("angry", "😠", ["😢", "😴"], "enojado"),
    pic("scared", "😨", ["😊", "🥱"], "asustado"),
    pw("Emocionado", "excited", ["bored", "tired"]),
    pe("nervous", "nervioso", ["enojado", "enfermo"]),
    fb("It's my birthday! I feel ___.", "excited", ["sick", "angry"], "En un cumpleaños uno se siente emocionado.", "¡Es mi cumpleaños! Me siento emocionado."),
    fb("How do you ___?", "feel", ["spell", "meet"], "«How do you feel?» significa «¿Cómo te sientes?».", "¿Cómo te sientes?"),
    mp([["angry", "enojado"], ["scared", "asustado"], ["bored", "aburrido"], ["sick", "enfermo"]]),
    ow("I feel scared.", "Me siento asustado"),
    sp("I feel excited!"),
    sp("How do you feel?"),
  ]),

  lesson(U, 7, "Repaso de la unidad 3", [
    card(
      "Recuerda",
      [item("Who is this?", "¿quién es?", "🤔"), item("She's my sister.", "ella es mi hermana", "👧"), item("His name is", "su nombre es (de él)", "👦"), item("They're", "ellos son", "👥"), item("I feel", "me siento", "🫶"), item("How do you feel?", "¿cómo te sientes?", "💬")],
      "«He» y «she» para una persona, «they» para varias. «His» es de un chico y «her» es de una chica.",
    ),
  ], [
    pic("uncle", "👨‍🦱", ["👴", "👦"], "tío"),
    pic("sad", "😢", ["😠", "😴"], "triste"),
    pw("Ellos son mis amigos.", "They're my friends.", ["We're my friends.", "He's my friend."]),
    pe("Her name is Mia.", "Ella se llama Mia.", ["Él se llama Mia.", "Mi nombre es Mia."]),
    fb("Ben is a boy. ___ is my cousin.", "He", ["She", "They"], "Ben es un chico, así que usamos «he».", "Ben es un niño. Él es mi primo."),
    fb("Ana and I are friends. ___ best friends.", "We're", ["They're", "She's"], "Hablamos de Ana y yo: «nosotros», es decir «we're».", "Ana y yo somos amigas. Somos mejores amigas."),
    fb("Grandpa is very ___. He isn't young.", "old", ["small", "angry"], "Si no es joven («young»), es mayor: «old».", "El abuelo es muy mayor. No es joven."),
    mp([["neighbor", "vecino"], ["bored", "aburrido"], ["aunt", "tía"], ["together", "juntos"]]),
    ow("She's my best friend.", "Ella es mi mejor amiga"),
    ow("He's very funny and nice.", "Él es muy gracioso y amable"),
    sp("This is my best friend."),
    sp("How do you feel?"),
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
    pic("angry", "😠", ["😢", "😴"], "enojado"),
    pe("neighbor", "vecino", ["amigo", "primo"]),
    fb("Ana and Mia are my friends. ___ very nice.", "They're", ["We're", "He's"], "Hablamos de dos personas, así que usamos «they're».", "Ana y Mia son mis amigas. Ellas son muy amables."),
  ]),
]);
