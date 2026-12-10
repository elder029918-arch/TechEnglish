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
  ]),
]);
