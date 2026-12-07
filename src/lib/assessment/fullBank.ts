import type { Level } from "@/lib/levels";

/**
 * Banco de la evaluación completa (inglés GENERAL). 10 preguntas por nivel:
 * 3 de gramática, 3 de vocabulario, 2 de lectura y 2 de escucha.
 * La respuesta correcta es siempre la opción 0 en el banco; al navegador se envían barajadas
 * y sin la respuesta.
 */
export type FullSkill = "grammar" | "vocab" | "reading" | "listening";

export interface FullItem {
  id: string;
  level: Level;
  skill: FullSkill;
  /** Lectura: el texto corto que hay que leer. */
  passage?: string;
  /** Escucha: lo que dice la voz. */
  audio?: string;
  prompt: string;
  options: string[];
}

export const FULL_ITEMS: FullItem[] = [
  // ───────── A1 ─────────
  { id: "fa1g1", level: "A1", skill: "grammar", prompt: "We ___ students at the same school.", options: ["are", "is", "am", "be"] },
  { id: "fa1g2", level: "A1", skill: "grammar", prompt: "___ your brother work in a bank?", options: ["Does", "Do", "Is", "Are"] },
  { id: "fa1g3", level: "A1", skill: "grammar", prompt: "I can't find ___ glasses. Have you seen them?", options: ["my", "me", "I", "mine"] },
  { id: "fa1v1", level: "A1", skill: "vocab", prompt: "The day after Monday is ___.", options: ["Tuesday", "Sunday", "Thursday", "Friday"] },
  { id: "fa1v2", level: "A1", skill: "vocab", prompt: "You sleep in a ___.", options: ["bed", "kitchen", "chair", "shower"] },
  { id: "fa1v3", level: "A1", skill: "vocab", prompt: "My mother's sister is my ___.", options: ["aunt", "cousin", "niece", "grandmother"] },
  { id: "fa1r1", level: "A1", skill: "reading", passage: "Hi, I'm Lucy. I'm 25 and I'm a nurse. I live with my cat in a small flat near the hospital.", prompt: "What is Lucy's job?", options: ["She's a nurse.", "She's a doctor.", "She's a student.", "She works in a shop."] },
  { id: "fa1r2", level: "A1", skill: "reading", passage: "SUPERMARKET — Open Monday to Saturday, 8 am to 9 pm. Closed on Sunday.", prompt: "When is the supermarket closed?", options: ["On Sunday", "On Saturday", "At 8 am", "Every evening"] },
  { id: "fa1l1", level: "A1", skill: "listening", audio: "It's half past seven. I'm having breakfast.", prompt: "What time is it?", options: ["7:30", "7:15", "8:30", "6:30"] },
  { id: "fa1l2", level: "A1", skill: "listening", audio: "I'd like two coffees and one orange juice, please.", prompt: "What does the person order?", options: ["Two coffees and a juice", "One coffee and two juices", "Three coffees", "Two juices"] },

  // ───────── A2 ─────────
  { id: "fa2g1", level: "A2", skill: "grammar", prompt: "When I was a child, I ___ in a small village.", options: ["lived", "live", "have lived", "am living"] },
  { id: "fa2g2", level: "A2", skill: "grammar", prompt: "Look at those clouds! It ___ rain.", options: ["is going to", "goes to", "will to", "is go to"] },
  { id: "fa2g3", level: "A2", skill: "grammar", prompt: "This is the ___ film I've ever seen.", options: ["worst", "baddest", "most bad", "worse"] },
  { id: "fa2v1", level: "A2", skill: "vocab", prompt: "I need to ___ some money from the cash machine.", options: ["take out", "take off", "put on", "give up"] },
  { id: "fa2v2", level: "A2", skill: "vocab", prompt: "The hotel room was very ___: clean, quiet and with a great view.", options: ["comfortable", "crowded", "noisy", "dirty"] },
  { id: "fa2v3", level: "A2", skill: "vocab", prompt: "Can you ___ me your pen for a minute?", options: ["lend", "borrow", "keep", "rent"] },
  { id: "fa2r1", level: "A2", skill: "reading", passage: "Dear Ana, thanks for the invitation! I'd love to come to your party on Saturday, but I have to work until 6. Is it OK if I arrive at 8? — Mark", prompt: "What is Mark's problem?", options: ["He can't arrive early because of work.", "He doesn't want to go to the party.", "He doesn't know where the party is.", "He is ill on Saturday."] },
  { id: "fa2r2", level: "A2", skill: "reading", passage: "Train to Madrid: cancelled because of bad weather. Passengers can use their tickets on the next train at 14:30 or ask for a refund at the ticket office.", prompt: "What can passengers do?", options: ["Take a later train or get their money back.", "Travel by bus for free.", "Wait until tomorrow morning.", "Buy a new ticket online."] },
  { id: "fa2l1", level: "A2", skill: "listening", audio: "Turn left at the bank, go straight on for two blocks, and the museum is on your right, opposite the park.", prompt: "Where is the museum?", options: ["Opposite the park", "Next to the bank", "Behind the park", "On the left after the bank"] },
  { id: "fa2l2", level: "A2", skill: "listening", audio: "I usually go to the gym after work, but this week I'm going in the mornings because I have English classes in the evening.", prompt: "Why is the speaker going to the gym in the mornings?", options: ["Because of evening English classes", "Because the gym is closed at night", "Because they finish work early", "Because mornings are less busy"] },

  // ───────── B1 ─────────
  { id: "fb1g1", level: "B1", skill: "grammar", prompt: "I ___ my keys. I can't get into the house!", options: ["have lost", "lost already", "am losing", "had lose"] },
  { id: "fb1g2", level: "B1", skill: "grammar", prompt: "If I ___ more free time, I would learn to play the guitar.", options: ["had", "have", "would have", "will have"] },
  { id: "fb1g3", level: "B1", skill: "grammar", prompt: "She asked me where ___.", options: ["I lived", "did I live", "do I live", "I do live"] },
  { id: "fb1v1", level: "B1", skill: "vocab", prompt: "We had to ___ the meeting because the manager was ill.", options: ["put off", "put up", "take up", "turn up"] },
  { id: "fb1v2", level: "B1", skill: "vocab", prompt: "He's very ___: he always tells the truth.", options: ["honest", "generous", "ambitious", "patient"] },
  { id: "fb1v3", level: "B1", skill: "vocab", prompt: "The concert was so popular that the tickets ___ in ten minutes.", options: ["sold out", "ran over", "came up", "broke down"] },
  { id: "fb1r1", level: "B1", skill: "reading", passage: "More and more people are choosing to cycle to work. Not only is it cheaper than driving, but studies show that cyclists arrive at work less stressed and more productive than people who commute by car.", prompt: "According to the text, what is one advantage of cycling to work?", options: ["People feel less stressed at work.", "It is faster than driving.", "Companies pay for the bicycles.", "There is less traffic in the city."] },
  { id: "fb1r2", level: "B1", skill: "reading", passage: "I'd been looking forward to the trip for months, but on the first day it rained non-stop. Luckily, our guide took us to a cooking class instead, and in the end it was the best part of the holiday.", prompt: "How did the writer feel about the cooking class?", options: ["It was the highlight of the trip.", "It was boring because of the rain.", "They didn't want to do it.", "It was cancelled."] },
  { id: "fb1l1", level: "B1", skill: "listening", audio: "I was going to buy the blue jacket, but they didn't have it in my size, so I ended up getting the black one, which was actually a bit cheaper.", prompt: "What did the speaker buy?", options: ["The black jacket", "The blue jacket", "Nothing", "Both jackets"] },
  { id: "fb1l2", level: "B1", skill: "listening", audio: "If you're coming by car, don't park in the main square, because it's very expensive. There's a free car park behind the station, and it's only a five-minute walk.", prompt: "What does the speaker recommend?", options: ["Parking behind the station", "Parking in the main square", "Taking a taxi", "Walking from home"] },

  // ───────── B2 ─────────
  { id: "fb2g1", level: "B2", skill: "grammar", prompt: "I wish I ___ so much last night. I've got a terrible headache.", options: ["hadn't drunk", "didn't drink", "haven't drunk", "wouldn't drink"] },
  { id: "fb2g2", level: "B2", skill: "grammar", prompt: "The report ___ by the time the director arrives tomorrow.", options: ["will have been finished", "will finish", "is finishing", "has been finished"] },
  { id: "fb2g3", level: "B2", skill: "grammar", prompt: "___ having studied for weeks, he failed the exam.", options: ["Despite", "Although", "However", "Even"] },
  { id: "fb2v1", level: "B2", skill: "vocab", prompt: "The company had to ___ 200 workers because of the crisis.", options: ["lay off", "lay down", "give in", "set off"] },
  { id: "fb2v2", level: "B2", skill: "vocab", prompt: "Her explanation was so ___ that nobody understood it.", options: ["vague", "accurate", "concise", "obvious"] },
  { id: "fb2v3", level: "B2", skill: "vocab", prompt: "I'm not used to ___ up so early.", options: ["getting", "get", "got", "have got"] },
  { id: "fb2r1", level: "B2", skill: "reading", passage: "While remote work has given employees greater flexibility, some managers argue that it has weakened team relationships. Spontaneous conversations by the coffee machine, they claim, often led to ideas that are now lost in scheduled video calls.", prompt: "What do some managers think has been lost?", options: ["Informal conversations that produced ideas", "Employees' flexibility", "The quality of video calls", "Productivity at home"] },
  { id: "fb2r2", level: "B2", skill: "reading", passage: "The museum's new exhibition has been a surprise success. Critics had predicted that a show about the history of rubbish would attract few visitors, yet tickets have been sold out for weeks.", prompt: "What is surprising about the exhibition?", options: ["It is popular although critics expected otherwise.", "It is about the history of the museum.", "Tickets are free.", "Critics loved it from the start."] },
  { id: "fb2l1", level: "B2", skill: "listening", audio: "To be honest, I'd have taken the job if the salary had been a bit higher, but relocating my whole family for that amount just didn't make sense.", prompt: "Why didn't the speaker take the job?", options: ["The pay wasn't high enough to justify moving.", "Their family didn't want to move.", "They didn't get an offer.", "The job was too far from home."] },
  { id: "fb2l2", level: "B2", skill: "listening", audio: "The flight itself was fine; it's the four hours we spent stuck at passport control that I'd rather forget.", prompt: "What was the worst part of the journey?", options: ["The long wait at passport control", "The flight", "Losing the passport", "Missing the connection"] },

  // ───────── C1 ─────────
  { id: "fc1g1", level: "C1", skill: "grammar", prompt: "Little ___ that the decision would change her life forever.", options: ["did she know", "she knew", "she did know", "knew she"] },
  { id: "fc1g2", level: "C1", skill: "grammar", prompt: "It's high time we ___ a decision about the budget.", options: ["made", "make", "will make", "have made"] },
  { id: "fc1g3", level: "C1", skill: "grammar", prompt: "___ the circumstances, the team performed remarkably well.", options: ["Given", "Giving", "Despite of", "Owing"] },
  { id: "fc1v1", level: "C1", skill: "vocab", prompt: "The minister's comments ___ a wave of criticism on social media.", options: ["sparked", "sparkled", "lit up", "fired off"] },
  { id: "fc1v2", level: "C1", skill: "vocab", prompt: "Her argument was so ___ that even her critics had to agree.", options: ["compelling", "tedious", "flimsy", "far-fetched"] },
  { id: "fc1v3", level: "C1", skill: "vocab", prompt: "He tends to ___ the truth when it suits him.", options: ["bend", "fold", "twist up", "break off"] },
  { id: "fc1r1", level: "C1", skill: "reading", passage: "Far from being a sign of laziness, boredom may serve a useful purpose. Researchers suggest that the discomfort it causes pushes us to seek new goals, making it, paradoxically, a driver of creativity rather than an obstacle to it.", prompt: "What is the main idea of the text?", options: ["Boredom can encourage creativity.", "Bored people are usually lazy.", "Creativity causes boredom.", "Researchers want to eliminate boredom."] },
  { id: "fc1r2", level: "C1", skill: "reading", passage: "The novel's ending is deliberately ambiguous: readers are left to decide for themselves whether the protagonist's return home represents reconciliation or defeat.", prompt: "What does the writer say about the ending?", options: ["It can be interpreted in more than one way.", "It is clearly happy.", "It was changed by the publisher.", "It explains everything."] },
  { id: "fc1l1", level: "C1", skill: "listening", audio: "I'm not saying the proposal is without merit; I just think we'd be wise to pilot it on a smaller scale before committing the entire budget.", prompt: "What is the speaker's view of the proposal?", options: ["It should be tested on a small scale first.", "It has no merit at all.", "The whole budget should be spent now.", "It should be rejected immediately."] },
  { id: "fc1l2", level: "C1", skill: "listening", audio: "Had the warning signs been taken seriously, the company might have avoided the scandal altogether, but by then the damage was done.", prompt: "What does the speaker imply?", options: ["The scandal could have been prevented.", "There were no warning signs.", "The company avoided the scandal.", "The damage was minor."] },
];
