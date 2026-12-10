import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 5;

export const unit05 = unit(U, "Animals", "Animales y partes del cuerpo", "A1", [
  lesson(U, 1, "Mascotas y animales de granja", [
    card("Mascotas", [item("pet", "mascota", "🐾"), item("dog", "perro", "🐶"), item("cat", "gato", "🐱"), item("bird", "pájaro", "🐦"), item("fish", "pez", "🐟"), item("rabbit", "conejo", "🐰")]),
    card("En la granja", [item("horse", "caballo", "🐴"), item("cow", "vaca", "🐮"), item("pig", "cerdo", "🐷"), item("duck", "pato", "🦆")], "«Fish» es igual en singular y plural."),
  ], [
    pic("dog", "🐶", ["🐱", "🐟"], "perro"),
    pic("horse", "🐴", ["🐮", "🐷"], "caballo"),
    pw("Gato", "cat", ["dog", "pig"]),
    pw("Cerdo", "pig", ["cow", "horse"]),
    pe("rabbit", "conejo", ["pájaro", "pato"]),
    fb("This is my pet. It's a ___.", "dog", ["horse", "cow"], "«A dog» es un perro.", "Esta es mi mascota. Es un perro."),
    lt("rabbit", "conejo"),
    mp([["cat", "gato"], ["bird", "pájaro"], ["fish", "pez"], ["cow", "vaca"]]),
    ow("It's my pet.", "Es mi mascota"),
    sp("It's a dog."),
  ]),

  lesson(U, 2, "Animales salvajes", [
    card("Animales grandes", [item("animal", "animal", "🐾"), item("lion", "león", "🦁"), item("tiger", "tigre", "🐯"), item("elephant", "elefante", "🐘"), item("giraffe", "jirafa", "🦒"), item("zebra", "cebra", "🦓")]),
    card("Más animales", [item("monkey", "mono", "🐒"), item("bear", "oso", "🐻"), item("snake", "serpiente", "🐍"), item("frog", "rana", "🐸")]),
  ], [
    pic("lion", "🦁", ["🐘", "🐍"], "león"),
    pic("monkey", "🐒", ["🦓", "🐸"], "mono"),
    pw("Elefante", "elephant", ["tiger", "bear"]),
    pe("giraffe", "jirafa", ["cebra", "mono"]),
    fb("The ___ is tall.", "giraffe", ["snake", "frog"], "Una jirafa es muy alta.", "La jirafa es alta."),
    fb("A ___ is a big cat.", "lion", ["frog", "zebra"], "Un león es un gato grande.", "Un león es un gato grande."),
    lt("monkey", "mono"),
    mp([["lion", "león"], ["bear", "oso"], ["snake", "serpiente"], ["zebra", "cebra"]]),
    ow("The monkey is funny.", "El mono es gracioso"),
    sp("The lion is big."),
  ]),

  lesson(U, 3, "El cuerpo", [
    card("La cabeza", [item("head", "cabeza", "🙂"), item("eyes", "ojos", "👀"), item("ears", "orejas", "👂"), item("nose", "nariz", "👃"), item("mouth", "boca", "👄"), item("hair", "pelo", "💇")], "Tenemos dos ojos y dos orejas: por eso usamos el plural «eyes» y «ears»."),
    card("El cuerpo", [item("hands", "manos", "✋"), item("arms", "brazos", "💪"), item("legs", "piernas", "🦵"), item("tail", "cola", "🐕")]),
  ], [
    pic("eyes", "👀", ["👂", "👃"], "ojos"),
    pic("mouth", "👄", ["👃", "👀"], "boca"),
    pw("Cabeza", "head", ["hair", "hands"]),
    pe("ears", "orejas", ["ojos", "manos"]),
    fb("This is my nose. These are my ___.", "eyes", ["hair", "head"], "«These are» va con plural: «eyes» (ojos).", "Esta es mi nariz. Estos son mis ojos."),
    fb("What's this? It's my ___.", "mouth", ["hands", "eyes"], "«It's my» va con una sola cosa: «mouth» (boca).", "¿Qué es esto? Es mi boca."),
    lt("hair", "pelo"),
    mp([["head", "cabeza"], ["hands", "manos"], ["arms", "brazos"], ["legs", "piernas"]]),
    ow("These are my ears.", "Estas son mis orejas"),
    sp("This is my nose."),
  ]),

  lesson(U, 4, "Tener: have y has", [
    card(
      "Have y has",
      [item("have", "tener (yo, tú, nosotros, ellos)", "🤲"), item("has", "tener (él, ella, eso)", "🤚"), item("I have a dog.", "tengo un perro", "🐶"), item("She has a cat.", "ella tiene un gato", "🐱"), item("He has a bird.", "él tiene un pájaro", "🐦")],
      "Con «I», «you», «we» y «they» usamos «have». Con «he», «she» e «it» usamos «has». También existe «have got» (muy usado en inglés británico), pero en Estados Unidos se dice más «I have».",
    ),
    card("Para hablar de animales", [item("long", "largo", "📏"), item("also", "también", "➕"), item("but", "pero", "↔️")]),
  ], [
    fb("I ___ a dog.", "have", ["has", "am"], "Con «I» usamos «have».", "Tengo un perro."),
    fb("She ___ a cat.", "has", ["have", "is"], "Con «she» usamos «has».", "Ella tiene un gato."),
    fb("My brother ___ a bird.", "has", ["have", "are"], "«My brother» es «he», así que usamos «has».", "Mi hermano tiene un pájaro."),
    fb("The monkey ___ a long tail.", "has", ["have", "are"], "«The monkey» es «it», así que usamos «has».", "El mono tiene una cola larga."),
    pw("Yo tengo un conejo.", "I have a rabbit.", ["She has a rabbit.", "I have a horse."]),
    pe("The elephant has a long nose.", "El elefante tiene una nariz larga.", ["El elefante es muy grande.", "El mono tiene una cola larga."]),
    ow("The dog has a long tail.", "El perro tiene una cola larga"),
    ow("She has a dog.", "Ella tiene un perro"),
    mp([["have", "tengo"], ["has", "tiene"], ["also", "también"], ["but", "pero"]]),
    sp("I have a dog."),
  ]),

  unitTest(U, "Prueba de la unidad 5", [
    pic("cow", "🐮", ["🐴", "🐷"], "vaca"),
    pic("nose", "👃", ["👂", "👄"], "nariz"),
    pw("Pájaro", "bird", ["fish", "duck"]),
    pe("monkey", "mono", ["oso", "serpiente"]),
    fb("She ___ a cat.", "has", ["have", "is"], "Con «she» usamos «has».", "Ella tiene un gato."),
    fb("I ___ a rabbit.", "have", ["has", "are"], "Con «I» usamos «have».", "Tengo un conejo."),
    fb("A ___ is a big cat.", "lion", ["frog", "zebra"], "Un león es un gato grande.", "Un león es un gato grande."),
    mp([["horse", "caballo"], ["tiger", "tigre"], ["head", "cabeza"], ["legs", "piernas"]]),
    ow("The giraffe has long legs.", "La jirafa tiene piernas largas"),
    lt("elephant", "elefante"),
    sp("I have a pet."),
  ]),
]);
