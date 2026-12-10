import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 9;

export const unit09 = unit(U, "My house and town", "La casa, los lugares y dónde está cada cosa", "A1+", [
  lesson(U, 1, "Mi casa", [
    card("Las habitaciones", [item("house", "casa (el edificio)", "🏠"), item("home", "hogar / casa", "🏡"), item("room", "habitación / cuarto", "🚪"), item("kitchen", "cocina", "🍳"), item("bedroom", "dormitorio", "🛏️"), item("bathroom", "baño", "🛁"), item("living room", "sala", "🛋️"), item("garden", "jardín", "🌳")], "«House» es el edificio y «home» es el hogar, donde vives."),
    card("¿Dónde?", [item("car", "carro / coche", "🚗"), item("in", "en / dentro de", "📥"), item("Where's Dad?", "¿dónde está papá?", "❓")], "«Where's» es «Where is»: pregunta dónde está algo o alguien."),
  ], [
    pic("kitchen", "🍳", ["🛏️", "🛁"], "cocina"),
    pic("bathroom", "🛁", ["🍳", "🌳"], "baño"),
    pw("Dormitorio", "bedroom", ["kitchen", "bathroom"]),
    pe("home", "hogar / casa", ["escuela", "jardín"]),
    fb("I eat in the ___.", "kitchen", ["bathroom", "car"], "«In the kitchen» significa «en la cocina».", "Como en la cocina."),
    fb("I sleep in my ___.", "bedroom", ["kitchen", "car"], "«In my bedroom» significa «en mi dormitorio».", "Duermo en mi dormitorio."),
    fb("Where's Dad? He's ___ the garden.", "in", ["my", "is"], "«In the garden» significa «en el jardín».", "¿Dónde está papá? Está en el jardín."),
    mp([["kitchen", "cocina"], ["bathroom", "baño"], ["garden", "jardín"], ["house", "casa"]]),
    ow("I'm in my bedroom.", "Estoy en mi dormitorio"),
    sp("I'm in the kitchen."),
  ]),

  lesson(U, 2, "Muebles y cosas", [
    card("Muebles", [item("bed", "cama", "🛏️"), item("table", "mesa", "🍽️"), item("sofa", "sofá", "🛋️"), item("lamp", "lámpara", "💡"), item("TV", "televisor", "📺")]),
    card("Más cosas", [item("phone", "teléfono", "📱"), item("mirror", "espejo", "🪞"), item("box", "caja", "📦"), item("picture", "cuadro / foto", "🖼️"), item("key", "llave", "🔑")]),
  ], [
    pic("bed", "🛏️", ["🛋️", "💡"], "cama"),
    pic("lamp", "💡", ["📺", "📱"], "lámpara"),
    pw("Espejo", "mirror", ["picture", "box"]),
    pe("TV", "televisor / tele", ["teléfono", "lámpara"]),
    fb("I sleep in my ___.", "bed", ["lamp", "key"], "Dormimos en la cama: «bed».", "Duermo en mi cama."),
    fb("This is my ___. It's in the living room.", "sofa", ["lamp", "phone"], "«Sofa» es el sofá de la sala.", "Este es mi sofá. Está en la sala."),
    lt("lamp", "lámpara"),
    mp([["bed", "cama"], ["table", "mesa"], ["phone", "teléfono"], ["key", "llave"]]),
    ow("This is my bed.", "Esta es mi cama"),
    sp("This is my room."),
  ]),

  lesson(U, 3, "¿Dónde está?", [
    card("Dónde está algo", [item("on", "sobre / encima de", "🔝"), item("under", "debajo de", "⬇️"), item("next to", "al lado de", "↔️"), item("behind", "detrás de", "🔙")], "Estas palabras (in, on, under, next to, behind) dicen dónde está algo. Van antes del lugar: «on the table»."),
    card("Preguntar", [item("Where is it?", "¿dónde está?", "❓"), item("here", "aquí", "📍"), item("there", "allí", "👉")]),
  ], [
    pic("on", "🔝", ["⬇️", "↔️"], "sobre, encima de"),
    pic("under", "⬇️", ["🔝", "↔️"], "debajo de"),
    pw("Debajo", "under", ["on", "behind"]),
    pe("behind", "detrás", ["encima", "debajo"]),
    fb("The cat is ___ the bed.", "under", ["on", "behind"], "«Under» significa «debajo de».", "El gato está debajo de la cama."),
    fb("The phone is ___ the table.", "on", ["under", "is"], "«On» significa «sobre» o «encima de».", "El teléfono está sobre la mesa."),
    fb("Where ___ my backpack?", "is", ["are", "am"], "«Backpack» es una sola cosa, así que usamos «is».", "¿Dónde está mi mochila?"),
    ow("The ball is under the bed.", "La pelota está debajo de la cama"),
    mp([["on", "sobre"], ["under", "debajo de"], ["behind", "detrás de"], ["here", "aquí"]]),
    sp("The ball is on the table."),
  ]),

  lesson(U, 4, "Mi pueblo o ciudad", [
    card("Lugares", [item("town", "pueblo / ciudad", "🏘️"), item("park", "parque", "🏞️"), item("store", "tienda", "🏪"), item("library", "biblioteca", "📚"), item("hospital", "hospital", "🏥"), item("restaurant", "restaurante", "🍽️"), item("bus stop", "parada de autobús", "🚏"), item("street", "calle", "🛣️")]),
    card("Hay…", [item("There is", "hay (una cosa)", "1️⃣"), item("There are", "hay (varias cosas)", "🔢"), item("Is there a park?", "¿hay un parque?", "❓")], "«There is» es para una cosa: «There is a park». «There are» es para varias: «There are two books»."),
  ], [
    pic("park", "🏞️", ["🏥", "🏪"], "parque"),
    pic("hospital", "🏥", ["🏞️", "🏪"], "hospital"),
    pw("Biblioteca", "library", ["store", "street"]),
    pe("There is a bus stop.", "Hay una parada de autobús.", ["Hay un parque.", "La parada está lejos."]),
    fb("There ___ a park in my town.", "is", ["are", "am"], "Una sola cosa: «There is».", "Hay un parque en mi pueblo."),
    fb("There ___ two books on the table.", "are", ["is", "am"], "Varias cosas: «There are».", "Hay dos libros sobre la mesa."),
    fb("___ there a store?", "Is", ["Are", "Do"], "Para preguntar por una sola cosa: «Is there…?».", "¿Hay una tienda?"),
    ow("There is a hospital in my town.", "Hay un hospital en mi pueblo"),
    mp([["town", "pueblo"], ["street", "calle"], ["restaurant", "restaurante"], ["store", "tienda"]]),
    sp("There is a park in my town."),
  ]),

  lesson(U, 5, "Transporte", [
    card("Medios de transporte", [item("bus", "autobús", "🚌"), item("train", "tren", "🚆"), item("plane", "avión", "✈️"), item("boat", "barco", "⛵"), item("taxi", "taxi", "🚕"), item("subway", "metro", "🚇")]),
    card("Cómo voy", [item("by", "en (un transporte)", "🚏"), item("walk", "caminar", "🚶"), item("How do you go to school?", "¿cómo vas a la escuela?", "❓"), item("far", "lejos", "↔️")], "Con el transporte usamos «by»: «I go to school by bus». Para ir a pie decimos «I walk to school»."),
  ], [
    pic("plane", "✈️", ["🚆", "⛵"], "avión"),
    pic("taxi", "🚕", ["🚌", "🚇"], "taxi"),
    pw("Barco", "boat", ["bus", "train"]),
    pe("I walk to school.", "Camino a la escuela.", ["Voy en autobús a la escuela.", "Estoy en la escuela."]),
    fb("I go to school ___ bus.", "by", ["at", "is"], "Para decir el transporte usamos «by»: «by bus».", "Voy a la escuela en autobús."),
    fb("How do you ___ to school?", "go", ["wake", "sleep"], "«How do you go to school?» significa «¿cómo vas a la escuela?».", "¿Cómo vas a la escuela?"),
    fb("My school is ___. I go by bus.", "far", ["fast", "early"], "«Far» significa «lejos». Por eso voy en autobús.", "Mi escuela está lejos. Voy en autobús."),
    mp([["bus", "autobús"], ["train", "tren"], ["subway", "metro"], ["walk", "caminar"]]),
    ow("I go to school by bus.", "Voy a la escuela en autobús"),
    sp("I walk to school."),
  ]),

  lesson(U, 6, "Indicaciones", [
    card("Izquierda y derecha", [item("left", "izquierda", "⬅️"), item("right", "derecha", "➡️"), item("Go straight", "sigue recto", "⬆️"), item("Turn left", "gira a la izquierda", "↰"), item("Turn right", "gira a la derecha", "↱")], "Para dar indicaciones usamos órdenes: «Go straight» y «Turn left»."),
    card("En el camino", [item("corner", "esquina", "🛣️"), item("stop", "alto / parar", "🛑"), item("map", "mapa", "🗺️")], "Para preguntar: «Excuse me, where is the library?»."),
  ], [
    pic("left", "⬅️", ["➡️", "⬆️"], "izquierda"),
    pic("Go straight", "⬆️", ["⬅️", "➡️"], "sigue recto"),
    pw("Gira a la derecha.", "Turn right.", ["Turn left.", "Go straight."]),
    pe("Excuse me, where is the library?", "Disculpa, ¿dónde está la biblioteca?", ["Disculpa, ¿hay una biblioteca?", "Disculpa, ¿qué hora es?"]),
    fb("Turn ___ at the corner.", "left", ["park", "map"], "«Turn left» significa «gira a la izquierda».", "Gira a la izquierda en la esquina."),
    fb("The park is ___ to the library.", "next", ["left", "behind"], "«Next to» significa «al lado de».", "El parque está al lado de la biblioteca."),
    fb("Go ___ and turn left.", "straight", ["stop", "map"], "«Go straight» significa «sigue recto».", "Sigue recto y gira a la izquierda."),
    mp([["left", "izquierda"], ["right", "derecha"], ["corner", "esquina"], ["map", "mapa"]]),
    ow("Turn left at the corner.", "Gira a la izquierda en la esquina"),
    sp("Go straight and turn right."),
  ]),

  lesson(U, 7, "Repaso de la unidad 9", [
    card(
      "Recuerda",
      [item("Where is it?", "¿dónde está?", "❓"), item("There is a park.", "hay un parque", "🏞️"), item("next to", "al lado de", "↔️"), item("I go to school by bus.", "voy a la escuela en autobús", "🚌"), item("Turn left", "gira a la izquierda", "↰"), item("Go straight", "sigue recto", "⬆️")],
      "«There is» es para una cosa y «there are» para varias. «In», «on», «under» y «behind» dicen dónde está algo.",
    ),
  ], [
    pic("kitchen", "🍳", ["🛏️", "🛁"], "cocina"),
    pic("train", "🚆", ["🚌", "✈️"], "tren"),
    pw("Detrás", "behind", ["under", "on"]),
    pe("There is a library next to the park.", "Hay una biblioteca al lado del parque.", ["Hay un parque al lado de la biblioteca.", "Hay dos bibliotecas."]),
    fb("The key is ___ the box.", "in", ["is", "right"], "«In the box» significa «en la caja».", "La llave está en la caja."),
    fb("There ___ two chairs in the kitchen.", "are", ["is", "am"], "Dos sillas es plural, así que usamos «There are».", "Hay dos sillas en la cocina."),
    fb("I go to the store ___ bike.", "by", ["on", "next"], "Con el transporte usamos «by»: «by bike».", "Voy a la tienda en bicicleta."),
    mp([["bus stop", "parada de autobús"], ["street", "calle"], ["boat", "barco"], ["right", "derecha"]]),
    ow("Turn right at the park.", "Gira a la derecha en el parque"),
    ow("There is a sofa in my living room.", "Hay un sofá en mi sala"),
    sp("Excuse me, where is the park?"),
    sp("I go to school by bus."),
  ]),

  unitTest(U, "Prueba de la unidad 9", [
    pic("bedroom", "🛏️", ["🍳", "🛁"], "dormitorio"),
    pic("lamp", "💡", ["📺", "🔑"], "lámpara"),
    pw("Cocina", "kitchen", ["bathroom", "bedroom"]),
    pw("Debajo", "under", ["on", "next to"]),
    pe("There are two books on the table.", "Hay dos libros sobre la mesa.", ["Hay un libro debajo de la mesa.", "Mis libros están en mi mochila."]),
    fb("Where ___ my phone?", "is", ["are", "am"], "«Phone» es una sola cosa, así que usamos «is».", "¿Dónde está mi teléfono?"),
    fb("There ___ a park in my town.", "is", ["are", "am"], "Una sola cosa: «There is».", "Hay un parque en mi pueblo."),
    fb("The cat is ___ the bed.", "under", ["on", "behind"], "«Under» significa «debajo de».", "El gato está debajo de la cama."),
    fb("The phone is ___ the table.", "on", ["under", "is"], "«On» significa «sobre» o «encima de».", "El teléfono está sobre la mesa."),
    mp([["house", "casa"], ["street", "calle"], ["sofa", "sofá"], ["here", "aquí"]]),
    ow("The ball is next to the box.", "La pelota está al lado de la caja"),
    sp("There is a library in my town."),
    pic("train", "🚆", ["🚌", "✈️"], "tren"),
    pw("Gira a la izquierda.", "Turn left.", ["Turn right.", "Go straight."]),
    fb("I go to school ___ bus.", "by", ["at", "is"], "Para decir el transporte usamos «by»: «by bus».", "Voy a la escuela en autobús."),
  ]),
]);
