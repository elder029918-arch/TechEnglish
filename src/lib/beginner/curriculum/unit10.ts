import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 10;

export const unit10 = unit(U, "Right now", "Ropa, clima y lo que pasa ahora mismo", "A1+", [
  lesson(U, 1, "La ropa", [
    card("Ropa", [item("shirt", "camisa", "👕"), item("pants", "pantalones", "👖"), item("shorts", "pantalones cortos", "🩳"), item("shoes", "zapatos", "👟"), item("socks", "calcetines", "🧦"), item("jacket", "chaqueta", "🧥"), item("hat", "sombrero / gorra", "🧢"), item("dress", "vestido", "👗")], "«Pants», «shorts», «shoes» y «socks» siempre van en plural."),
    card("Usar ropa", [item("clothes", "ropa", "👚"), item("wear", "usar / llevar puesto", "🧍"), item("glasses", "lentes / anteojos", "👓")]),
  ], [
    pic("shirt", "👕", ["👖", "👟"], "camisa"),
    pic("shoes", "👟", ["🧥", "🧢"], "zapatos"),
    pw("Chaqueta", "jacket", ["shirt", "dress"]),
    pe("glasses", "lentes / anteojos", ["sombrero", "zapatos"]),
    fb("I wear a ___ on my head.", "hat", ["shirt", "socks"], "Un sombrero o gorra («hat») va en la cabeza.", "Uso un sombrero en la cabeza."),
    fb("I wear a ___ and pants to school.", "shirt", ["hat", "dress"], "«Shirt» significa «camisa».", "Uso una camisa y pantalones a la escuela."),
    lt("shirt", "camisa"),
    mp([["dress", "vestido"], ["socks", "calcetines"], ["shorts", "pantalones cortos"], ["clothes", "ropa"]]),
    ow("I wear a blue shirt.", "Uso una camisa azul"),
    sp("I wear a hat."),
  ]),

  lesson(U, 2, "El clima", [
    card("El clima", [item("weather", "clima", "🌤️"), item("sunny", "soleado", "☀️"), item("rainy", "lluvioso", "🌧️"), item("cloudy", "nublado", "☁️"), item("windy", "con viento", "💨"), item("snowy", "con nieve", "❄️")], "Para decir cómo está el clima: «It's sunny» (está soleado)."),
    card("Temperatura", [item("hot", "caliente / de calor", "🥵"), item("warm", "templado", "🌡️"), item("cold", "frío", "🥶"), item("What's the weather like?", "¿cómo está el clima?", "❓")]),
  ], [
    pic("sunny", "☀️", ["🌧️", "❄️"], "soleado"),
    pic("snowy", "❄️", ["☀️", "💨"], "con nieve"),
    pw("Hace frío.", "It's cold.", ["It's hot.", "It's sunny."]),
    pw("Está nublado.", "It's cloudy.", ["It's windy.", "It's rainy."]),
    pe("What's the weather like?", "¿Cómo está el clima?", ["¿Qué hora es?", "¿Qué día es?"]),
    fb("It's hot. I wear ___.", "shorts", ["a jacket", "pants"], "Cuando hace calor usamos «shorts» (pantalones cortos).", "Hace calor. Uso pantalones cortos."),
    fb("It's cold. I wear a ___.", "jacket", ["dress", "hat"], "Cuando hace frío usamos una «jacket» (chaqueta).", "Hace frío. Uso una chaqueta."),
    mp([["snowy", "con nieve"], ["cloudy", "nublado"], ["hot", "calor"], ["cold", "frío"]]),
    ow("It's a sunny day.", "Es un día soleado"),
    sp("It's sunny today."),
  ]),

  lesson(U, 3, "Lo que pasa ahora", [
    card("Ahora mismo", [item("now", "ahora", "⏱️"), item("right now", "ahora mismo", "⚡"), item("What are you doing?", "¿qué estás haciendo?", "❓")], "Para hablar de lo que pasa ahora usamos «am / is / are» y un verbo con «-ing»: «I'm reading», «She's dancing»."),
    card("Verbos con -ing (1)", [item("running", "corriendo", "🏃"), item("reading", "leyendo", "📚"), item("swimming", "nadando", "🏊"), item("dancing", "bailando", "💃"), item("singing", "cantando", "🎤")], "Algunos verbos duplican la letra («run → running») y otros pierden la «e» («dance → dancing»)."),
    card("Verbos con -ing (2)", [item("playing", "jugando", "🎮"), item("eating", "comiendo", "🍴"), item("drinking", "bebiendo", "🥤"), item("sleeping", "durmiendo", "😴")]),
  ], [
    pic("running", "🏃", ["🏊", "💃"], "corriendo"),
    pic("sleeping", "😴", ["🍴", "🏃"], "durmiendo"),
    pw("Estoy comiendo.", "I'm eating.", ["I eat.", "I'm sleeping."]),
    pe("What are you doing?", "¿Qué estás haciendo?", ["¿Qué haces cada día?", "¿Cómo te llamas?"]),
    fb("I'm ___ right now.", "reading", ["read", "has"], "Para lo que pasa ahora usamos «-ing»: «reading».", "Estoy leyendo ahora mismo."),
    fb("What ___ you doing?", "are", ["is", "do"], "Con «you» usamos «are»: «What are you doing?».", "¿Qué estás haciendo?"),
    fb("He ___ playing video games.", "is", ["are", "has"], "Con «he» usamos «is»: «He is playing».", "Él está jugando videojuegos."),
    ow(["I'm drinking water now.", "Now I'm drinking water."], "Estoy bebiendo agua ahora"),
    mp([["now", "ahora"], ["running", "corriendo"], ["sleeping", "durmiendo"], ["singing", "cantando"]]),
    sp("I'm reading right now."),
  ]),

  lesson(U, 4, "Descríbelo", [
    card("Qué llevas puesto", [item("wearing", "llevando puesto", "👚"), item("What are you wearing?", "¿qué llevas puesto?", "❓"), item("sweater", "suéter", "🧶"), item("boots", "botas", "🥾"), item("umbrella", "paraguas", "☂️")], "«I'm wearing a jacket» significa «llevo puesta una chaqueta» (ahora mismo)."),
    card("Afuera", [item("raining", "lloviendo", "🌧️"), item("snowing", "nevando", "❄️"), item("outside", "afuera", "🏞️"), item("It's raining.", "está lloviendo", "☔")]),
  ], [
    pic("umbrella", "☂️", ["🧢", "🧦"], "paraguas"),
    pic("boots", "🥾", ["🧥", "🧢"], "botas"),
    pw("Está lloviendo.", "It's raining.", ["It's snowing.", "It's windy."]),
    pe("outside", "afuera", ["adentro", "aquí"]),
    fb("It's cold and it's ___.", "snowing", ["hat", "dress"], "«Snowing» significa «nevando».", "Hace frío y está nevando."),
    fb("She's ___ a hat.", "wearing", ["wear", "has"], "Para lo que pasa ahora: «She's wearing».", "Ella lleva puesto un sombrero."),
    fb("It's ___. I have an umbrella.", "raining", ["sunny", "snowing"], "Un paraguas («umbrella») se usa cuando está lloviendo.", "Está lloviendo. Tengo un paraguas."),
    ow("It's raining outside.", "Está lloviendo afuera"),
    mp([["wearing", "llevando puesto"], ["boots", "botas"], ["umbrella", "paraguas"], ["outside", "afuera"]]),
    sp("I'm wearing a jacket."),
  ]),

  lesson(U, 5, "¿Qué hace tu familia?", [
    card("Qué hacen", [item("cooking", "cocinando", "🍳"), item("working", "trabajando", "💼"), item("studying", "estudiando", "📚"), item("cleaning", "limpiando", "🧹"), item("talking", "hablando", "🗣️"), item("writing", "escribiendo", "✍️")], "Si el verbo termina en «e», la quitamos antes de «-ing»: «write → writing»."),
    card("Él, ella, ellos", [item("He's cooking.", "él está cocinando", "👨‍🍳"), item("She's working.", "ella está trabajando", "👩‍💼"), item("They're studying.", "ellos están estudiando", "🧑‍🎓")], "Con «he» y «she» usamos «is» (He's, She's). Con «they» usamos «are» (They're)."),
  ], [
    pic("cooking", "🍳", ["🧹", "💼"], "cocinando"),
    pic("cleaning", "🧹", ["📚", "🗣️"], "limpiando"),
    pw("Mi mamá está cocinando.", "My mom is cooking.", ["My mom is working.", "My mom can cook."]),
    pe("They're studying.", "Ellos están estudiando.", ["Ellos están trabajando.", "Ellas están hablando."]),
    fb("My dad ___ working.", "is", ["are", "am"], "«My dad» es «he», así que usamos «is».", "Mi papá está trabajando."),
    fb("My brother and sister ___ studying.", "are", ["is", "am"], "Son dos personas («they»), así que usamos «are».", "Mi hermano y mi hermana están estudiando."),
    fb("She's ___ in her notebook.", "writing", ["write", "read"], "Para lo que pasa ahora usamos «-ing»: «writing».", "Ella está escribiendo en su cuaderno."),
    mp([["cooking", "cocinando"], ["working", "trabajando"], ["cleaning", "limpiando"], ["talking", "hablando"]]),
    ow("He's cleaning the kitchen.", "Él está limpiando la cocina"),
    sp("My mom is cooking."),
  ]),

  lesson(U, 6, "Preguntas con -ing", [
    card("Preguntar y responder", [item("Are you…?", "¿estás…?", "🙋"), item("Is he…?", "¿está él…?", "👦"), item("Yes, I am.", "sí, lo estoy", "✅"), item("Yes, he is.", "sí, lo está", "✅"), item("No, I'm not.", "no, no lo estoy", "❌")], "Para preguntar ponemos «Are» o «Is» al inicio: «Are you reading?», «Is he sleeping?»."),
    card("¿Qué hacen?", [item("What is she doing?", "¿qué está haciendo ella?", "❓"), item("What are they doing?", "¿qué están haciendo ellos?", "❓❓")]),
  ], [
    pw("¿Estás comiendo?", "Are you eating?", ["Do you eat?", "Is he eating?"]),
    pw("¿Qué está haciendo ella?", "What is she doing?", ["What are you doing?", "What are they doing?"]),
    pe("Is he sleeping?", "¿Él está durmiendo?", ["¿Ella está durmiendo?", "¿Él duerme todos los días?"]),
    pe("What are they doing?", "¿Qué están haciendo ellos?", ["¿Qué estás haciendo?", "¿Qué hacen todos los días?"]),
    fb("___ you reading?", "Are", ["Is", "Do"], "Con «you» usamos «Are»: «Are you reading?».", "¿Estás leyendo?"),
    fb("___ he playing soccer? Yes, he is.", "Is", ["Are", "Do"], "Con «he» usamos «Is»: «Is he playing?».", "¿Está él jugando al fútbol? Sí, está jugando."),
    fb("Are you sleeping? No, I'm ___.", "not", ["no", "don't"], "La respuesta corta es «No, I'm not».", "¿Estás durmiendo? No, no estoy durmiendo."),
    mp([["Are you…?", "¿Estás…?"], ["Yes, I am.", "Sí, lo estoy."], ["No, I'm not.", "No, no lo estoy."], ["Is he…?", "¿Está él…?"]]),
    ow("Are you working right now?", "¿Estás trabajando ahora mismo?"),
    sp("What are they doing?"),
  ]),

  lesson(U, 7, "Repaso de la unidad 10", [
    card(
      "Recuerda",
      [item("What are you doing?", "¿qué estás haciendo?", "❓"), item("I'm reading right now.", "estoy leyendo ahora mismo", "📚"), item("It's raining.", "está lloviendo", "☔"), item("What are you wearing?", "¿qué llevas puesto?", "👚"), item("She is cooking.", "ella está cocinando", "🍳"), item("Are you…?", "¿estás…?", "🙋")],
      "Para lo que pasa ahora usamos «am / is / are» y un verbo con «-ing».",
    ),
  ], [
    pic("jacket", "🧥", ["🧢", "🧦"], "chaqueta"),
    pic("cloudy", "☁️", ["☀️", "❄️"], "nublado"),
    pw("Está nevando.", "It's snowing.", ["It's raining.", "It's windy."]),
    pe("What is she doing?", "¿Qué está haciendo ella?", ["¿Qué estás haciendo?", "¿Qué está haciendo él?"]),
    fb("They ___ playing outside.", "are", ["is", "am"], "Con «they» usamos «are».", "Ellos están jugando afuera."),
    fb("It's hot. I'm wearing ___.", "shorts", ["boots", "a sweater"], "Cuando hace calor usamos «shorts» (pantalones cortos).", "Hace calor. Llevo pantalones cortos."),
    fb("___ he sleeping? No, he isn't.", "Is", ["Are", "Do"], "Con «he» usamos «Is».", "¿Está durmiendo? No, no está durmiendo."),
    mp([["umbrella", "paraguas"], ["sweater", "suéter"], ["studying", "estudiando"], ["windy", "con viento"]]),
    ow("Are you wearing a hat?", "¿Llevas puesto un sombrero?"),
    ow("My mom is working right now.", "Mi mamá está trabajando ahora mismo"),
    sp("What are you wearing?"),
    sp("It's raining outside."),
  ]),

  unitTest(U, "Prueba de la unidad 10", [
    pic("sunny", "☀️", ["🌧️", "❄️"], "soleado"),
    pic("shoes", "👟", ["🧥", "🧢"], "zapatos"),
    pw("Hace frío.", "It's cold.", ["It's hot.", "It's sunny."]),
    pw("Está lloviendo.", "It's raining.", ["It's snowing.", "It's sunny."]),
    pe("What are you doing?", "¿Qué estás haciendo?", ["¿Qué hora es?", "¿Qué te gusta?"]),
    fb("She is ___.", "dancing", ["dance", "has"], "Para lo que pasa ahora usamos «-ing»: «dancing».", "Ella está bailando."),
    fb("I'm ___ right now.", "reading", ["read", "has"], "Para lo que pasa ahora usamos «-ing»: «reading».", "Estoy leyendo ahora mismo."),
    fb("What are you ___?", "wearing", ["wear", "has"], "«What are you wearing?» pregunta qué llevas puesto.", "¿Qué llevas puesto?"),
    mp([["hat", "sombrero"], ["pants", "pantalones"], ["windy", "con viento"], ["now", "ahora"]]),
    ow("I'm wearing a blue jacket.", "Llevo puesta una chaqueta azul"),
    ow("It's sunny and hot today.", "Hoy está soleado y hace calor"),
    sp("It's sunny today."),
    pic("cooking", "🍳", ["🧹", "💼"], "cocinando"),
    pw("¿Estás comiendo?", "Are you eating?", ["Do you eat?", "Is he eating?"]),
    fb("My dad ___ working.", "is", ["are", "am"], "«My dad» es «he», así que usamos «is».", "Mi papá está trabajando."),
  ]),
]);
