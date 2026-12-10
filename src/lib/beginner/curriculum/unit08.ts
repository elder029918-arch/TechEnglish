import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 8;

export const unit08 = unit(U, "I can do it!", "Deportes, pasatiempos y lo que sabes hacer", "A1", [
  lesson(U, 1, "Deportes", [
    card("Deportes", [item("sport", "deporte", "🏅"), item("soccer", "fútbol", "⚽"), item("basketball", "baloncesto", "🏀"), item("baseball", "béisbol", "⚾"), item("tennis", "tenis", "🎾"), item("volleyball", "voleibol", "🏐")], "En Estados Unidos «soccer» es el fútbol de pelota redonda."),
    card("Jugar", [item("play", "jugar", "🎮"), item("plays", "juega (él, ella)", "🕹️"), item("team", "equipo", "👥"), item("ball", "pelota", "🏀"), item("game", "juego / partido", "🎲")], "«I play soccer» (yo juego fútbol). Con he y she: «She plays tennis»."),
  ], [
    pic("soccer", "⚽", ["🏀", "🎾"], "fútbol"),
    pic("tennis", "🎾", ["⚽", "🏐"], "tenis"),
    pw("Béisbol", "baseball", ["basketball", "volleyball"]),
    pe("team", "equipo", ["juego", "pelota"]),
    fb("I ___ soccer.", "play", ["plays", "has"], "Con «I» el verbo «play» va sin «s».", "Juego al fútbol."),
    fb("She ___ tennis.", "plays", ["play", "has"], "Con «she» el verbo lleva «s»: «plays».", "Ella juega al tenis."),
    lt("ball", "pelota"),
    mp([["soccer", "fútbol"], ["tennis", "tenis"], ["team", "equipo"], ["game", "juego"]]),
    ow("I play basketball.", "Juego baloncesto"),
    sp("I play soccer."),
  ]),

  lesson(U, 2, "Pasatiempos", [
    card("Acciones", [item("swim", "nadar", "🏊"), item("run", "correr", "🏃"), item("jump", "saltar", "🤸"), item("dance", "bailar", "💃"), item("sing", "cantar", "🎤"), item("draw", "dibujar", "🖍️"), item("read", "leer", "📚")], "«I like to swim» significa «me gusta nadar». Después de «to» el verbo va tal cual."),
    card("Pasatiempos", [item("hobby", "pasatiempo", "🎯"), item("ride a bike", "andar en bicicleta", "🚴"), item("play the guitar", "tocar la guitarra", "🎸"), item("play video games", "jugar videojuegos", "🎮")]),
  ], [
    pic("swim", "🏊", ["🏃", "🎤"], "nadar"),
    pic("dance", "💃", ["🏊", "🎸"], "bailar"),
    pw("Correr", "run", ["jump", "swim"]),
    pe("hobby", "pasatiempo", ["deporte", "juego"]),
    fb("I ___ a bike.", "ride", ["play", "sing"], "En inglés se dice «ride a bike» (andar en bicicleta).", "Ando en bicicleta."),
    fb("She plays the ___.", "guitar", ["video", "bike"], "«Play the guitar» significa «tocar la guitarra».", "Ella toca la guitarra."),
    lt("sing", "cantar"),
    mp([["swim", "nadar"], ["run", "correr"], ["draw", "dibujar"], ["read", "leer"]]),
    ow("I like to dance.", "Me gusta bailar"),
    sp("I like to sing."),
  ]),

  lesson(U, 3, "Puedo, no puedo", [
    card("Can y can't", [item("can", "poder / saber hacer", "💪"), item("can't", "no poder", "🚫"), item("Can you…?", "¿puedes…?", "🙋"), item("Yes, I can.", "sí, puedo", "✅"), item("No, I can't.", "no, no puedo", "❌")], "Después de «can» el verbo va tal cual, sin «s»: «She can swim». «Can't» es «cannot»."),
    card("Cómo lo haces", [item("well", "bien", "👍"), item("fast", "rápido", "💨"), item("slow", "lento", "🐢")]),
  ], [
    fb("I ___ swim.", "can", ["am", "has"], "«I can swim» significa «sé nadar» o «puedo nadar».", "Puedo nadar."),
    fb("___ you swim?", "Can", ["Are", "Is"], "Las preguntas con «can» empiezan con «Can».", "¿Puedes nadar?"),
    fb("I can ___.", "run", ["fast", "is"], "Después de «can» va un verbo: «run».", "Puedo correr."),
    fb("A tiger is ___.", "fast", ["slow", "small"], "«Fast» significa «rápido». Los tigres corren muy rápido.", "El tigre es rápido."),
    pw("No puedo correr.", "I can't run.", ["I can run.", "I don't run."]),
    pe("Can you dance?", "¿Puedes bailar?", ["¿Te gusta bailar?", "¿Bailas todos los días?"]),
    ow("I can swim well.", "Puedo nadar bien"),
    ow("Can you play soccer?", "¿Puedes jugar al fútbol?"),
    mp([["can", "poder"], ["can't", "no puedo"], ["fast", "rápido"], ["slow", "lento"]]),
    sp("I can swim."),
  ]),

  lesson(U, 4, "¿Qué sabes hacer?", [
    card("Habilidades", [item("What can you do?", "¿qué sabes hacer?", "❓"), item("good at", "bueno en", "👍"), item("best", "el mejor", "🥇"), item("a little", "un poco", "🤏")], "«I'm good at soccer» significa «soy bueno en el fútbol»."),
    card("Más verbos", [item("talk", "hablar", "🗣️"), item("write", "escribir", "✍️"), item("cook", "cocinar", "🍳"), item("or", "o", "🔀")]),
  ], [
    fb("I'm good ___ soccer.", "at", ["to", "my"], "«Good at» significa «bueno en».", "Soy bueno en el fútbol."),
    fb("She's good at ___.", "math", ["can", "best"], "«Good at math» significa «buena en matemáticas».", "Ella es buena en matemáticas."),
    fb("What ___ you do?", "can", ["are", "has"], "«What can you do?» pregunta qué sabes hacer.", "¿Qué sabes hacer?"),
    fb("Is it a cat ___ a dog?", "or", ["and", "but"], "«Or» significa «o» y sirve para elegir.", "¿Es un gato o un perro?"),
    pw("Puedo cocinar.", "I can cook.", ["I can't cook.", "I can write."]),
    pe("best", "el mejor", ["el peor", "rápido"]),
    ow("I can write well.", "Puedo escribir bien"),
    ow("She is good at music.", "Ella es buena en música"),
    mp([["talk", "hablar"], ["write", "escribir"], ["cook", "cocinar"], ["a little", "un poco"]]),
    sp("What can you do?"),
  ]),

  lesson(U, 5, "Música e instrumentos", [
    card("Instrumentos", [item("instrument", "instrumento", "🎷"), item("piano", "piano", "🎹"), item("drums", "batería / tambores", "🥁"), item("violin", "violín", "🎻"), item("trumpet", "trompeta", "🎺")], "«Play the» + instrumento: «I play the piano» (toco el piano)."),
    card("Música", [item("song", "canción", "🎵"), item("band", "banda", "🎸"), item("listen to music", "escuchar música", "🎧"), item("loud", "fuerte (de volumen)", "🔊")]),
  ], [
    pic("drums", "🥁", ["🎹", "🎺"], "batería"),
    pic("violin", "🎻", ["🎺", "🥁"], "violín"),
    pw("Canción", "song", ["band", "piano"]),
    pe("trumpet", "trompeta", ["violín", "batería"]),
    fb("I play the ___.", "piano", ["song", "loud"], "«Play the piano» significa «tocar el piano».", "Toco el piano."),
    fb("I like to ___ to music.", "listen", ["write", "read"], "«Listen to music» significa «escuchar música».", "Me gusta escuchar música."),
    fb("The drums are very ___.", "loud", ["quiet", "small"], "«Loud» significa «fuerte» (de volumen).", "La batería suena muy fuerte."),
    mp([["violin", "violín"], ["trumpet", "trompeta"], ["band", "banda"], ["song", "canción"]]),
    ow("I can play the piano.", "Puedo tocar el piano"),
    sp("I play the drums."),
  ]),

  lesson(U, 6, "Me gusta + -ing", [
    card("Lo que me gusta hacer", [item("drawing", "dibujar", "🖍️"), item("cooking", "cocinar", "🍳"), item("riding a bike", "andar en bicicleta", "🚴"), item("watching TV", "ver la tele", "📺"), item("listening to music", "escuchar música", "🎧"), item("playing", "jugar", "🎮")], "Después de «like» y «love» podemos usar un verbo con «-ing»: «I like drawing» (me gusta dibujar)."),
    card("Opiniones", [item("hate", "odiar", "😤"), item("fun", "divertido", "🎉")], "«Hate» es lo contrario de «love». «It's fun» significa «es divertido»."),
  ], [
    pic("drawing", "🖍️", ["🍳", "📺"], "dibujar"),
    pic("watching TV", "📺", ["🎧", "🚴"], "ver la tele"),
    pw("Me gusta dibujar.", "I like drawing.", ["I like cooking.", "I can draw."]),
    pe("I love cooking.", "Me encanta cocinar.", ["No me gusta cocinar.", "Sé cocinar."]),
    fb("I like ___ a bike.", "riding", ["ride", "run"], "Después de «like» usamos «-ing»: «riding».", "Me gusta andar en bicicleta."),
    fb("I like ___ to music.", "listening", ["listen", "sing"], "Después de «like» usamos «-ing»: «listening».", "Me gusta escuchar música."),
    fb("I ___ homework. It's not fun.", "hate", ["love", "like"], "«Hate» significa «odiar». La tarea no es divertida («not fun»).", "Odio la tarea. No es divertida."),
    mp([["drawing", "dibujar"], ["cooking", "cocinar"], ["hate", "odiar"], ["fun", "divertido"]]),
    ow("I like watching TV.", "Me gusta ver la tele"),
    sp("I like playing soccer."),
  ]),

  lesson(U, 7, "Repaso de la unidad 8", [
    card(
      "Recuerda",
      [item("I play soccer.", "juego al fútbol", "⚽"), item("I can swim.", "sé nadar", "🏊"), item("Can you dance?", "¿sabes bailar?", "💃"), item("I'm good at math.", "soy bueno en matemáticas", "➕"), item("I like drawing.", "me gusta dibujar", "🖍️"), item("What can you do?", "¿qué sabes hacer?", "❓")],
      "Después de «can» va el verbo sin «s». Después de «like» podemos usar «-ing».",
    ),
  ], [
    pic("basketball", "🏀", ["⚽", "🎾"], "baloncesto"),
    pic("piano", "🎹", ["🥁", "🎻"], "piano"),
    pw("Cantar", "sing", ["swim", "draw"]),
    pe("Can you play the guitar?", "¿Puedes tocar la guitarra?", ["¿Te gusta la guitarra?", "¿Tienes una guitarra?"]),
    fb("She ___ volleyball.", "plays", ["play", "can"], "Con «she» el verbo lleva «s»: «plays».", "Ella juega voleibol."),
    fb("I ___ swim, but I can't dance.", "can", ["am", "has"], "«I can swim» significa «sé nadar»; «can't» significa «no puedo».", "Sé nadar, pero no sé bailar."),
    fb("I like ___ in the band.", "playing", ["play", "plays"], "Después de «like» usamos «-ing»: «playing».", "Me gusta tocar en la banda."),
    mp([["trumpet", "trompeta"], ["team", "equipo"], ["cooking", "cocinar"], ["can't", "no puedo"]]),
    ow("Can you play the piano?", "¿Puedes tocar el piano?"),
    ow("She is good at drawing.", "Ella es buena dibujando"),
    sp("I can play the drums."),
    sp("What can you do?"),
  ]),

  unitTest(U, "Prueba de la unidad 8", [
    pic("tennis", "🎾", ["⚽", "🏊"], "tenis"),
    pic("dance", "💃", ["🏃", "🎤"], "bailar"),
    pw("Nadar", "swim", ["jump", "run"]),
    pw("No puedo cantar.", "I can't sing.", ["I can sing.", "I don't sing."]),
    pe("Can you play soccer?", "¿Puedes jugar al fútbol?", ["¿Te gusta el fútbol?", "¿Tienes una pelota?"]),
    fb("She ___ basketball.", "plays", ["play", "can"], "Con «she» el verbo lleva «s»: «plays».", "Ella juega baloncesto."),
    fb("I ___ swim.", "can", ["am", "has"], "«I can swim» significa «puedo nadar».", "Puedo nadar."),
    fb("___ you play the guitar?", "Can", ["Are", "Is"], "Las preguntas con «can» empiezan con «Can».", "¿Puedes tocar la guitarra?"),
    fb("I'm good ___ math.", "at", ["to", "my"], "«Good at» significa «bueno en».", "Soy bueno en matemáticas."),
    mp([["team", "equipo"], ["hobby", "pasatiempo"], ["fast", "rápido"], ["good at", "bueno en"]]),
    ow("I can play the guitar.", "Puedo tocar la guitarra"),
    sp("I like to swim."),
    pic("drums", "🥁", ["🎹", "🎺"], "batería"),
    pe("I love cooking.", "Me encanta cocinar.", ["No me gusta cocinar.", "Sé cocinar."]),
    fb("I like ___ a bike.", "riding", ["ride", "run"], "Después de «like» usamos «-ing»: «riding».", "Me gusta andar en bicicleta."),
  ]),
]);
