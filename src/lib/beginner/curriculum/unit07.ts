import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 7;

export const unit07 = unit(U, "My day", "Tu rutina, los días y la hora", "A1", [
  lesson(U, 1, "Mi rutina", [
    card("Por la mañana", [item("wake up", "despertarse", "⏰"), item("get up", "levantarse", "🛏️"), item("brush my teeth", "cepillarme los dientes", "🪥"), item("take a shower", "ducharme", "🚿"), item("get dressed", "vestirme", "👕")], "Con «I» el verbo va tal cual: «I wake up», «I get up»."),
    card("Durante el día", [item("go to school", "ir a la escuela", "🚌"), item("do my homework", "hacer mi tarea", "📝"), item("go to bed", "acostarme", "🌙"), item("sleep", "dormir", "😴"), item("every day", "todos los días", "📅")]),
  ], [
    pic("wake up", "⏰", ["🪥", "🚿"], "despertarse"),
    pic("take a shower", "🚿", ["🪥", "🛏️"], "ducharse"),
    pw("Me despierto.", "I wake up.", ["I go to bed.", "I get dressed."]),
    pw("Hago mi tarea.", "I do my homework.", ["I eat lunch.", "I brush my teeth."]),
    pe("every day", "todos los días", ["a veces", "hoy"]),
    fb("I ___ my teeth.", "brush", ["wake", "sleep"], "«Brush my teeth» significa «cepillarme los dientes».", "Me cepillo los dientes."),
    lt("sleep", "dormir"),
    mp([["get up", "levantarse"], ["sleep", "dormir"], ["wake up", "despertarse"], ["go to school", "ir a la escuela"]]),
    ow(["I wake up every day.", "Every day I wake up."], "Me despierto todos los días", "En inglés «every day» puede ir al final o al inicio."),
    sp("I go to school every day."),
  ]),

  lesson(U, 2, "Los días de la semana", [
    card("De lunes a jueves", [item("Monday", "lunes", "1️⃣"), item("Tuesday", "martes", "2️⃣"), item("Wednesday", "miércoles", "3️⃣"), item("Thursday", "jueves", "4️⃣")], "En inglés los días siempre se escriben con mayúscula."),
    card("De viernes a domingo", [item("Friday", "viernes", "5️⃣"), item("Saturday", "sábado", "6️⃣"), item("Sunday", "domingo", "7️⃣")]),
    card("Más palabras", [item("week", "semana", "🗓️"), item("weekend", "fin de semana", "🎉"), item("tomorrow", "mañana (el día siguiente)", "➡️"), item("What day is it?", "¿qué día es?", "❓")]),
  ], [
    pw("Lunes", "Monday", ["Sunday", "Friday"]),
    pw("Sábado", "Saturday", ["Sunday", "Thursday"]),
    pe("Wednesday", "miércoles", ["jueves", "martes"]),
    fb("Monday, Tuesday, ___, Thursday.", "Wednesday", ["Friday", "Sunday"], "El orden es: Monday, Tuesday, Wednesday, Thursday.", "Lunes, martes, miércoles, jueves."),
    fb("Friday, Saturday, ___.", "Sunday", ["Monday", "Tuesday"], "Después de «Saturday» viene «Sunday».", "Viernes, sábado, domingo."),
    fb("What ___ is it today?", "day", ["name", "color"], "«What day is it?» pregunta qué día de la semana es.", "¿Qué día es hoy?"),
    fb("Today is Friday. ___ is Saturday.", "Tomorrow", ["Today", "Week"], "«Tomorrow» significa «mañana» (el día siguiente).", "Hoy es viernes. Mañana es sábado."),
    mp([["Monday", "lunes"], ["Tuesday", "martes"], ["Thursday", "jueves"], ["Sunday", "domingo"]]),
    ow("Today is Tuesday.", "Hoy es martes"),
    sp("Today is Monday."),
  ]),

  lesson(U, 3, "¿Qué hora es?", [
    card("La hora", [item("time", "hora / tiempo", "⏰"), item("clock", "reloj", "🕰️"), item("What time is it?", "¿qué hora es?", "❓"), item("o'clock", "en punto", "🕐"), item("half past", "y media", "🕧"), item("at", "a (a las…)", "📍")], "«It's seven o'clock» es «son las siete en punto». «It's half past seven» es «son las siete y media»."),
    card("Momentos", [item("noon", "mediodía", "🕛"), item("early", "temprano", "🌅"), item("late", "tarde (fuera de hora)", "🐢")]),
  ], [
    pic("It's three o'clock.", "🕒", ["🕕", "🕘"], "son las tres en punto"),
    pic("It's half past seven.", "🕢", ["🕖", "🕗"], "son las siete y media"),
    pw("¿Qué hora es?", "What time is it?", ["What day is it?", "What color is it?"]),
    fb("It's seven ___.", "o'clock", ["time", "clock"], "«O'clock» significa «en punto».", "Son las siete en punto."),
    fb("I go to school ___ eight o'clock.", "at", ["to", "my"], "Para decir la hora de algo usamos «at»: «at eight o'clock».", "Voy a la escuela a las ocho en punto."),
    fb("What ___ is it?", "time", ["day", "clock"], "«What time is it?» pregunta la hora.", "¿Qué hora es?"),
    ow("It's nine o'clock.", "Son las nueve en punto"),
    ow("I wake up at seven o'clock.", "Me despierto a las siete en punto"),
    mp([["clock", "reloj"], ["noon", "mediodía"], ["early", "temprano"], ["late", "tarde"]]),
    sp("What time is it?"),
  ]),

  lesson(U, 4, "Él y ella: el verbo con -s", [
    card(
      "Con he y she",
      [item("wakes up", "se despierta", "⏰"), item("goes", "va", "🚶"), item("does", "hace", "📝"), item("brushes", "se cepilla", "🪥"), item("eats", "come", "🍴"), item("drinks", "bebe", "🥤"), item("sleeps", "duerme", "😴")],
      "Con «he», «she» e «it» el verbo lleva una «s»: «she eats», «he sleeps». Algunos cambian más: go → goes, do → does.",
    ),
    card("Cada cuánto", [item("always", "siempre", "🔁"), item("never", "nunca", "🚫")]),
  ], [
    fb("She ___ up at seven.", "wakes", ["wake", "has"], "Con «she» el verbo lleva «s»: «wakes up».", "Ella se despierta a las siete."),
    fb("He ___ to school at eight.", "goes", ["go", "has"], "Con «he», «go» cambia a «goes».", "Él va a la escuela a las ocho."),
    fb("My sister ___ milk.", "drinks", ["drink", "are"], "«My sister» es «she», así que el verbo lleva «s»: «drinks».", "Mi hermana bebe leche."),
    fb("I ___ breakfast at eight.", "eat", ["eats", "has"], "Con «I» el verbo no lleva «s»: «I eat».", "Desayuno a las ocho."),
    pw("Ella come arroz.", "She eats rice.", ["She eat rice.", "I eat rice."]),
    pe("He does his homework.", "Él hace su tarea.", ["Ella hace su tarea.", "Él tiene tarea."]),
    ow("She brushes her teeth.", "Ella se cepilla los dientes"),
    ow("He always eats breakfast.", "Él siempre desayuna"),
    mp([["always", "siempre"], ["never", "nunca"], ["goes", "va"], ["sleeps", "duerme"]]),
    sp("She goes to school at eight."),
  ]),

  lesson(U, 5, "Meses, estaciones y cumpleaños", [
    card("Los meses", [item("January, February, March", "enero, febrero, marzo", "❄️"), item("April, May, June", "abril, mayo, junio", "🌷"), item("July, August, September", "julio, agosto, septiembre", "☀️"), item("October, November, December", "octubre, noviembre, diciembre", "🍂")], "Los meses también se escriben siempre con mayúscula."),
    card("Las estaciones", [item("spring", "primavera", "🌷"), item("summer", "verano", "🏖️"), item("fall", "otoño", "🍂"), item("winter", "invierno", "⛄")], "En Estados Unidos «fall» es el otoño. También existe «autumn»."),
    card("Tu cumpleaños", [item("My birthday is in", "mi cumpleaños es en", "🎂"), item("When is your birthday?", "¿cuándo es tu cumpleaños?", "❓")], "Con los meses usamos «in»: «My birthday is in May». «When» pregunta cuándo."),
  ], [
    pic("summer", "🏖️", ["⛄", "🌷"], "verano"),
    pic("winter", "⛄", ["🏖️", "🍂"], "invierno"),
    pw("Mayo", "May", ["March", "June"]),
    pe("When is your birthday?", "¿Cuándo es tu cumpleaños?", ["¿Cuántos años tienes?", "¿Qué hora es?"]),
    fb("My birthday is ___ May.", "in", ["at", "is"], "Con los meses usamos «in»: «in May».", "Mi cumpleaños es en mayo."),
    fb("Spring, summer, ___, winter.", "fall", ["Monday", "June"], "Las cuatro estaciones en orden: spring, summer, fall, winter.", "Primavera, verano, otoño, invierno."),
    mp([["spring", "primavera"], ["summer", "verano"], ["fall", "otoño"], ["winter", "invierno"]]),
    ow("My birthday is in May.", "Mi cumpleaños es en mayo"),
    sp("My birthday is in June."),
    sp("When is your birthday?"),
  ]),

  lesson(U, 6, "Con qué frecuencia", [
    card("Cada cuánto", [item("sometimes", "a veces", "🔄"), item("usually", "generalmente", "👍"), item("often", "a menudo", "🔁"), item("How often…?", "¿con qué frecuencia…?", "❓")], "De más a menos: «always» (siempre), «usually», «often», «sometimes» y «never» (nunca). Van antes del verbo: «I always eat breakfast»."),
    card("Cuándo", [item("in the morning", "por la mañana", "🌅"), item("in the afternoon", "por la tarde", "☀️"), item("at night", "por la noche", "🌙"), item("on weekends", "los fines de semana", "🎉")]),
  ], [
    pw("A veces", "sometimes", ["always", "never"]),
    pe("often", "a menudo", ["nunca", "siempre"]),
    pe("How often do you read?", "¿Con qué frecuencia lees?", ["¿A qué hora lees?", "¿Qué lees?"]),
    fb("I ___ eat breakfast. I eat it every day.", "always", ["never", "sometimes"], "«Every day» (todos los días) quiere decir «always» (siempre).", "Siempre desayuno. Lo como todos los días."),
    fb("I go to bed early. I ___ go to bed late.", "never", ["always", "often"], "Si siempre te acuestas temprano, tarde «never» (nunca).", "Me acuesto temprano. Nunca me acuesto tarde."),
    fb("I wake up ___ the morning.", "in", ["at", "on"], "Con partes del día usamos «in»: «in the morning».", "Me despierto por la mañana."),
    mp([["sometimes", "a veces"], ["usually", "generalmente"], ["often", "a menudo"], ["at night", "por la noche"]]),
    ow("I usually eat breakfast.", "Generalmente desayuno"),
    ow("She sometimes goes to school early.", "Ella a veces va temprano a la escuela"),
    sp("I usually wake up early."),
  ]),

  lesson(U, 7, "Repaso de la unidad 7", [
    card(
      "Recuerda",
      [item("What day is it?", "¿qué día es?", "📅"), item("What time is it?", "¿qué hora es?", "⏰"), item("I wake up at seven o'clock.", "me despierto a las siete", "⏰"), item("She goes to school.", "ella va a la escuela", "🚌"), item("always", "siempre", "🔁"), item("sometimes", "a veces", "🔄"), item("When is your birthday?", "¿cuándo es tu cumpleaños?", "🎂")],
      "Con «he», «she» e «it» el verbo lleva «s»: «she goes». Las palabras como «always» van antes del verbo.",
    ),
  ], [
    pic("It's six o'clock.", "🕕", ["🕒", "🕘"], "son las seis en punto"),
    pic("winter", "⛄", ["🏖️", "🌷"], "invierno"),
    pw("Viernes", "Friday", ["Thursday", "Sunday"]),
    pe("When is your birthday?", "¿Cuándo es tu cumpleaños?", ["¿Qué hora es?", "¿Qué día es hoy?"]),
    fb("She ___ breakfast at seven.", "eats", ["eat", "are"], "Con «she» el verbo lleva «s»: «eats».", "Ella desayuna a las siete."),
    fb("He ___ his homework at four o'clock.", "does", ["do", "is"], "Con «he», «do» cambia a «does».", "Él hace su tarea a las cuatro en punto."),
    fb("I eat lunch at noon every day. I ___ eat lunch at noon.", "always", ["never", "sometimes"], "«Every day» quiere decir «always» (siempre).", "Como el almuerzo al mediodía todos los días. Siempre almuerzo al mediodía."),
    mp([["usually", "generalmente"], ["often", "a menudo"], ["spring", "primavera"], ["half past", "y media"]]),
    ow("My birthday is in April.", "Mi cumpleaños es en abril"),
    ow("I usually wake up at seven o'clock.", "Generalmente me despierto a las siete en punto"),
    sp("What time is it?"),
    sp("I sometimes go to bed late."),
  ]),

  unitTest(U, "Prueba de la unidad 7", [
    pic("It's nine o'clock.", "🕘", ["🕒", "🕖"], "son las nueve en punto"),
    pic("wake up", "⏰", ["🛏️", "🪥"], "despertarse"),
    pw("Jueves", "Thursday", ["Tuesday", "Saturday"]),
    pw("Me cepillo los dientes.", "I brush my teeth.", ["I take a shower.", "I go to bed."]),
    pe("What time is it?", "¿Qué hora es?", ["¿Qué día es?", "¿Cómo estás?"]),
    fb("Today is Wednesday. ___ is Thursday.", "Tomorrow", ["Today", "Time"], "«Tomorrow» significa «mañana» (el día siguiente).", "Hoy es miércoles. Mañana es jueves."),
    fb("She ___ up at seven.", "wakes", ["wake", "has"], "Con «she» el verbo lleva «s»: «wakes up».", "Ella se despierta a las siete."),
    fb("He ___ to school at eight.", "goes", ["go", "has"], "Con «he», «go» cambia a «goes».", "Él va a la escuela a las ocho."),
    fb("I go to school ___ eight o'clock.", "at", ["to", "my"], "Para decir la hora de algo usamos «at».", "Voy a la escuela a las ocho en punto."),
    mp([["Friday", "viernes"], ["Sunday", "domingo"], ["every day", "todos los días"], ["always", "siempre"]]),
    ow("She does her homework at four o'clock.", "Ella hace su tarea a las cuatro en punto"),
    sp("I wake up at seven o'clock."),
    pw("A veces", "sometimes", ["always", "never"]),
    pe("When is your birthday?", "¿Cuándo es tu cumpleaños?", ["¿Qué hora es?", "¿Qué día es hoy?"]),
    fb("My birthday is ___ May.", "in", ["at", "is"], "Con los meses usamos «in»: «in May».", "Mi cumpleaños es en mayo."),
  ]),
]);
