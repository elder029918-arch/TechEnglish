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

  lesson(U, 5, "Insectos y animales del mar", [
    card("Insectos", [item("bee", "abeja", "🐝"), item("butterfly", "mariposa", "🦋"), item("ant", "hormiga", "🐜"), item("spider", "araña", "🕷️")], "Una araña no es un insecto, pero la ponemos aquí porque es un animal pequeño."),
    card("En el mar", [item("sea", "mar", "🌊"), item("whale", "ballena", "🐋"), item("shark", "tiburón", "🦈"), item("dolphin", "delfín", "🐬"), item("octopus", "pulpo", "🐙"), item("turtle", "tortuga", "🐢")]),
  ], [
    pic("butterfly", "🦋", ["🐝", "🕷️"], "mariposa"),
    pic("whale", "🐋", ["🐬", "🦈"], "ballena"),
    pw("Araña", "spider", ["ant", "bee"]),
    pw("Tiburón", "shark", ["dolphin", "whale"]),
    pe("octopus", "pulpo", ["tortuga", "delfín"]),
    fb("A ___ has eight legs.", "spider", ["bee", "shark"], "Una araña tiene ocho patas.", "Una araña tiene ocho patas."),
    fb("A ___ is a big sea animal.", "whale", ["bee", "ant"], "Una ballena es un animal grande del mar.", "Una ballena es un animal grande del mar."),
    mp([["bee", "abeja"], ["ant", "hormiga"], ["dolphin", "delfín"], ["turtle", "tortuga"]]),
    lt("bee", "abeja"),
    sp("The whale is a big animal."),
  ]),

  lesson(U, 6, "Describir animales", [
    card("Cómo son", [item("fast", "rápido", "💨"), item("slow", "lento", "🐌"), item("strong", "fuerte", "💪"), item("cute", "lindo", "🥰"), item("dangerous", "peligroso", "⚠️")], "«The rabbit is fast, but the turtle is slow» (El conejo es rápido, pero la tortuga es lenta)."),
    card("Qué tienen", [item("wings", "alas", "🦅"), item("fur", "pelaje", "🧶"), item("teeth", "dientes", "🦷")], "Usamos «has» para decir qué tiene un animal: «It has a long tail», «The bird has wings»."),
  ], [
    pic("fast", "💨", ["🐌", "💪"], "rápido"),
    pic("slow", "🐌", ["💨", "🥰"], "lento"),
    pw("Peligroso", "dangerous", ["strong", "cute"]),
    pe("fur", "pelaje", ["alas", "dientes"]),
    fb("A bird has ___.", "wings", ["fur", "teeth"], "Los pájaros tienen alas: «wings».", "Un pájaro tiene alas."),
    fb("The rabbit is fast, but the turtle is ___.", "slow", ["strong", "cute"], "«But» marca un contraste: rápido contra lento («slow»).", "El conejo es rápido, pero la tortuga es lenta."),
    fb("The shark has big ___. It's dangerous.", "teeth", ["wings", "fur"], "Un tiburón tiene dientes grandes: «teeth».", "El tiburón tiene dientes grandes. Es peligroso."),
    mp([["fast", "rápido"], ["slow", "lento"], ["strong", "fuerte"], ["cute", "lindo"]]),
    ow("The elephant is big and strong.", "El elefante es grande y fuerte"),
    sp("The rabbit is fast, but the turtle is slow."),
  ]),

  lesson(U, 7, "Repaso de la unidad 5", [
    card(
      "Recuerda",
      [item("I have a dog.", "tengo un perro", "🐶"), item("She has a cat.", "ella tiene un gato", "🐱"), item("It has a long tail.", "tiene una cola larga", "🐒"), item("What's this?", "¿qué es esto?", "❓"), item("fast", "rápido", "💨"), item("slow", "lento", "🐌")],
      "«Have» va con I, you, we, they. «Has» va con he, she, it.",
    ),
  ], [
    pic("giraffe", "🦒", ["🐘", "🦓"], "jirafa"),
    pic("butterfly", "🦋", ["🐝", "🐜"], "mariposa"),
    pw("Ojos", "eyes", ["ears", "hands"]),
    pe("The turtle is slow.", "La tortuga es lenta.", ["La tortuga es grande.", "El conejo es rápido."]),
    fb("My dog ___ a long tail.", "has", ["have", "is"], "«My dog» es «it», así que usamos «has».", "Mi perro tiene una cola larga."),
    fb("I ___ two books.", "have", ["has", "am"], "Con «I» usamos «have».", "Tengo dos libros."),
    fb("A snake has no ___.", "legs", ["eyes", "head"], "Las serpientes no tienen patas: «no legs».", "Una serpiente no tiene patas."),
    mp([["bee", "abeja"], ["shark", "tiburón"], ["tail", "cola"], ["strong", "fuerte"]]),
    ow("My cat has a long tail.", "Mi gato tiene una cola larga"),
    ow("The spider has eight legs.", "La araña tiene ocho patas"),
    sp("I have a cat and a dog."),
    sp("The whale is big."),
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
    pic("butterfly", "🦋", ["🐝", "🕷️"], "mariposa"),
    pe("slow", "lento", ["rápido", "fuerte"]),
    fb("The shark has big ___. It's dangerous.", "teeth", ["wings", "fur"], "Un tiburón tiene dientes grandes: «teeth».", "El tiburón tiene dientes grandes. Es peligroso."),
  ]),
]);
