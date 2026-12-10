import { card, fb, item, lesson, lt, mp, ow, pe, pic, pw, sp, unit, unitTest } from "./dsl";

const U = 6;

export const unit06 = unit(U, "Food I like", "Comida, bebidas y lo que te gusta", "A1", [
  lesson(U, 1, "Frutas y comida", [
    card("Frutas", [item("apple", "manzana", "🍎"), item("banana", "banana / plátano", "🍌"), item("grapes", "uvas", "🍇"), item("strawberry", "fresa / frutilla", "🍓")]),
    card("Comida", [item("food", "comida", "🍽️"), item("bread", "pan", "🍞"), item("rice", "arroz", "🍚"), item("egg", "huevo", "🥚"), item("cheese", "queso", "🧀"), item("pizza", "pizza", "🍕"), item("chicken", "pollo", "🍗")], "«Bread», «rice» y «cheese» no llevan «a»: no decimos «a rice»."),
  ], [
    pic("apple", "🍎", ["🍌", "🍞"], "manzana"),
    pic("pizza", "🍕", ["🍞", "🍌"], "pizza"),
    pw("Pan", "bread", ["rice", "egg"]),
    pw("Arroz", "rice", ["bread", "cheese"]),
    pe("cheese", "queso", ["huevo", "pollo"]),
    fb("A ___ is yellow.", "banana", ["grapes", "rice"], "Decimos «a banana» (una banana). «Grapes» está en plural y «rice» no lleva «a».", "Una banana es amarilla."),
    lt("banana", "banana"),
    mp([["apple", "manzana"], ["egg", "huevo"], ["rice", "arroz"], ["food", "comida"]]),
    ow("This is my food.", "Esta es mi comida"),
    sp("This is a pizza."),
  ]),

  lesson(U, 2, "Bebidas y postres", [
    card("Bebidas", [item("water", "agua", "💧"), item("milk", "leche", "🥛"), item("juice", "jugo", "🧃"), item("thirsty", "con sed", "🥵")]),
    card("Comer algo", [item("ice cream", "helado", "🍦"), item("cake", "pastel / torta", "🍰"), item("cookie", "galleta", "🍪"), item("chocolate", "chocolate", "🍫"), item("sandwich", "sándwich", "🥪"), item("salad", "ensalada", "🥗"), item("hungry", "con hambre", "🤤")], "Para decir que tienes hambre o sed: «I'm hungry», «I'm thirsty» (en inglés usamos «ser», no «tener»)."),
  ], [
    pic("milk", "🥛", ["💧", "🥗"], "leche"),
    pic("cake", "🍰", ["🥪", "💧"], "pastel"),
    pw("Agua", "water", ["milk", "juice"]),
    pe("thirsty", "con sed", ["con hambre", "cansado"]),
    fb("I'm hungry. A ___, please.", "sandwich", ["water", "juice"], "Si tienes hambre, pides comida: «a sandwich».", "Tengo hambre. Un sándwich, por favor."),
    fb("I'm ___. Water, please.", "thirsty", ["hungry", "tired"], "«Thirsty» significa «con sed».", "Tengo sed. Agua, por favor."),
    lt("milk", "leche"),
    mp([["milk", "leche"], ["juice", "jugo"], ["cake", "pastel"], ["salad", "ensalada"]]),
    ow("Water, please.", "Agua, por favor"),
    sp("I'm hungry."),
  ]),

  lesson(U, 3, "Me gusta, no me gusta", [
    card("Gustos", [item("like", "gustar", "👍"), item("love", "encantar", "❤️"), item("don't", "no (con el verbo)", "🚫"), item("really", "de verdad", "💯")], "«I like pizza» (me gusta la pizza). «I don't like fish» (no me gusta el pescado). «Love» es más fuerte que «like»."),
    card("Cómo es la comida", [item("delicious", "delicioso", "😋"), item("sweet", "dulce", "🍬"), item("healthy", "saludable", "🥗"), item("snack", "merienda / bocadillo", "🍿")]),
  ], [
    fb("I ___ pizza.", "like", ["don't", "has"], "«I like pizza» significa «me gusta la pizza».", "Me gusta la pizza."),
    fb("I ___ like fish.", "don't", ["am", "has"], "Para decir que algo no te gusta usamos «I don't like».", "No me gusta el pescado."),
    fb("I ___ chocolate! It's delicious.", "love", ["don't", "has"], "«Love» significa «encantar»: algo que te gusta mucho.", "¡Me encanta el chocolate! Es delicioso."),
    fb("A salad is ___.", "healthy", ["tired", "sad"], "«Healthy» significa «saludable».", "Una ensalada es saludable."),
    pw("Me gusta el queso.", "I like cheese.", ["I don't like cheese.", "I have cheese."]),
    pe("I really like pizza.", "De verdad me gusta la pizza.", ["No me gusta la pizza.", "Tengo una pizza."]),
    ow("I don't like milk.", "No me gusta la leche"),
    ow("I really like ice cream.", "De verdad me gusta el helado"),
    mp([["like", "gustar"], ["love", "encantar"], ["sweet", "dulce"], ["snack", "merienda"]]),
    sp("I like pizza."),
  ]),

  lesson(U, 4, "¿Te gusta…?", [
    card("Preguntar", [item("Do you like…?", "¿te gusta…?", "🙋"), item("What do you like?", "¿qué te gusta?", "❓"), item("Yes, I do.", "sí, me gusta", "✅"), item("No, I don't.", "no, no me gusta", "❌")], "Para preguntar usamos «Do»: «Do you like pizza?». Respondemos «Yes, I do» o «No, I don't»."),
    card("Las comidas", [item("eat", "comer", "🍴"), item("drink", "beber", "🥤"), item("breakfast", "desayuno", "🍳"), item("lunch", "almuerzo", "🍱"), item("dinner", "cena", "🍝"), item("for", "para / de", "🎁")], "«For breakfast» significa «para el desayuno»: «I eat eggs for breakfast»."),
  ], [
    fb("___ you like pizza?", "Do", ["Are", "Is"], "Las preguntas con «like» empiezan con «Do».", "¿Te gusta la pizza?"),
    fb("Do you like cake? Yes, I ___.", "do", ["am", "have"], "A «Do you…?» respondemos «Yes, I do».", "¿Te gusta el pastel? Sí, me gusta."),
    fb("Do you like fish? No, I ___.", "don't", ["do", "am"], "Para decir que no, usamos «No, I don't».", "¿Te gusta el pescado? No, no me gusta."),
    fb("I eat an egg for ___.", "breakfast", ["hungry", "delicious"], "«For breakfast» significa «para el desayuno».", "Como un huevo en el desayuno."),
    pw("¿Qué te gusta?", "What do you like?", ["Do you like pizza?", "What's your name?"]),
    pe("lunch", "almuerzo", ["cena", "desayuno"]),
    ow("Do you like cheese?", "¿Te gusta el queso?"),
    ow("I eat rice for lunch.", "Como arroz en el almuerzo"),
    mp([["eat", "comer"], ["drink", "beber"], ["dinner", "cena"], ["breakfast", "desayuno"]]),
    sp("Do you like pizza?"),
  ]),

  lesson(U, 5, "Verduras y platos", [
    card("Verduras", [item("carrot", "zanahoria", "🥕"), item("tomato", "tomate", "🍅"), item("potato", "papa / patata", "🥔"), item("corn", "maíz / choclo", "🌽"), item("onion", "cebolla", "🧅")]),
    card("Platos", [item("soup", "sopa", "🍲"), item("pasta", "pasta", "🍝"), item("hamburger", "hamburguesa", "🍔"), item("fries", "papas fritas", "🍟"), item("meat", "carne", "🥩")], "«Meat» y «pasta» no llevan «a»: no decimos «a meat»."),
  ], [
    pic("carrot", "🥕", ["🍅", "🌽"], "zanahoria"),
    pic("soup", "🍲", ["🍔", "🥩"], "sopa"),
    pw("Papa", "potato", ["tomato", "corn"]),
    pe("hamburger", "hamburguesa", ["pizza", "sopa"]),
    fb("A carrot is ___.", "orange", ["blue", "pink"], "Las zanahorias son de color naranja: «orange».", "Una zanahoria es naranja."),
    fb("Pasta is my favorite ___.", "food", ["subject", "teacher"], "«Food» significa «comida».", "La pasta es mi comida favorita."),
    mp([["potato", "papa"], ["corn", "maíz"], ["fries", "papas fritas"], ["meat", "carne"]]),
    ow("I like tomato soup.", "Me gusta la sopa de tomate"),
    lt("soup", "sopa"),
    sp("I like pasta."),
  ]),

  lesson(U, 6, "Pedir comida", [
    card("En el restaurante", [item("restaurant", "restaurante", "🍽️"), item("menu", "menú", "📋"), item("waiter", "mesero", "🤵"), item("hot", "caliente", "🔥"), item("cold", "frío", "🥶")]),
    card("Pedir y ofrecer", [item("I want", "quiero", "🙋"), item("some", "un poco de / algo de", "➕"), item("Would you like…?", "¿quieres…? / ¿te gustaría…?", "🤔"), item("Here you are", "aquí tienes", "🤲")], "Para pedir: «I want some water, please». Para ofrecer: «Would you like some juice?». Al dar algo decimos «Here you are»."),
  ], [
    pic("menu", "📋", ["🤵", "🔥"], "menú"),
    pic("hot", "🔥", ["🥶", "📋"], "caliente"),
    pw("Quiero agua, por favor.", "I want some water, please.", ["I like water, please.", "I have some water, please."]),
    pe("Would you like some juice?", "¿Quieres un poco de jugo?", ["¿Te gusta el jugo?", "¿Tienes jugo?"]),
    fb("I ___ a pizza, please.", "want", ["like", "have"], "«I want» significa «quiero». Es lo que decimos al pedir.", "Quiero una pizza, por favor."),
    fb("Ice cream is ___.", "cold", ["hot", "angry"], "El helado es frío: «cold».", "El helado es frío."),
    mp([["restaurant", "restaurante"], ["waiter", "mesero"], ["hot", "caliente"], ["cold", "frío"]]),
    ow("I want some water, please.", "Quiero un poco de agua, por favor"),
    sp("I want a sandwich, please."),
    sp("Here you are."),
  ]),

  lesson(U, 7, "Repaso de la unidad 6", [
    card(
      "Recuerda",
      [item("I like pizza.", "me gusta la pizza", "🍕"), item("I don't like fish.", "no me gusta el pescado", "🐟"), item("Do you like cake?", "¿te gusta el pastel?", "🍰"), item("Yes, I do.", "sí, me gusta", "✅"), item("I want some water, please.", "quiero un poco de agua, por favor", "💧"), item("Here you are", "aquí tienes", "🤲")],
      "«Do you like…?» se responde con «Yes, I do» o «No, I don't». Para pedir algo decimos «I want… , please».",
    ),
  ], [
    pic("apple", "🍎", ["🍌", "🍇"], "manzana"),
    pic("hamburger", "🍔", ["🍕", "🥪"], "hamburguesa"),
    pe("breakfast", "desayuno", ["almuerzo", "cena"]),
    pw("Me encanta la pizza.", "I love pizza.", ["I don't like pizza.", "I have pizza."]),
    fb("___ you like soup?", "Do", ["Are", "Is"], "Las preguntas con «like» empiezan con «Do».", "¿Te gusta la sopa?"),
    fb("I'm hungry. I ___ a sandwich, please.", "want", ["don't", "am"], "«I want» significa «quiero».", "Tengo hambre. Quiero un sándwich, por favor."),
    fb("Ice cream is ___. I like it.", "sweet", ["hot", "tired"], "«Sweet» significa «dulce».", "El helado es dulce. Me gusta."),
    mp([["cheese", "queso"], ["soup", "sopa"], ["menu", "menú"], ["delicious", "delicioso"]]),
    ow("Do you like pasta?", "¿Te gusta la pasta?"),
    ow("I want some juice, please.", "Quiero un poco de jugo, por favor"),
    sp("I like tomato soup."),
    sp("Do you want some water?"),
  ]),

  unitTest(U, "Prueba de la unidad 6", [
    pic("cheese", "🧀", ["🍞", "🥚"], "queso"),
    pw("Pan", "bread", ["rice", "egg"]),
    pw("Me gusta el helado.", "I like ice cream.", ["I don't like ice cream.", "I have ice cream."]),
    pe("thirsty", "con sed", ["con hambre", "feliz"]),
    fb("Do you like fish? No, I ___.", "don't", ["do", "am"], "Para decir que no, usamos «No, I don't».", "¿Te gusta el pescado? No, no me gusta."),
    fb("___ you like cake?", "Do", ["Are", "Is"], "Las preguntas con «like» empiezan con «Do».", "¿Te gusta el pastel?"),
    fb("A salad is ___.", "healthy", ["tired", "sad"], "«Healthy» significa «saludable».", "Una ensalada es saludable."),
    mp([["breakfast", "desayuno"], ["lunch", "almuerzo"], ["dinner", "cena"], ["snack", "merienda"]]),
    ow("I eat a sandwich for lunch.", "Como un sándwich en el almuerzo"),
    lt("bread", "pan"),
    sp("I like cake."),
    pic("soup", "🍲", ["🍔", "🥩"], "sopa"),
    pw("Quiero agua, por favor.", "I want some water, please.", ["I like water, please.", "I have some water, please."]),
    fb("Waiter: ___ you are. Ana: Thank you!", "Here", ["Come", "Meet"], "Al dar algo decimos «Here you are» (aquí tienes).", "Mesero: Aquí tienes. Ana: ¡Gracias!"),
  ]),
]);
