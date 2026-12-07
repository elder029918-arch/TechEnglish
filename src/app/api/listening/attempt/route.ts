import { NextResponse } from "next/server";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { findSentence } from "@/lib/generated/store";
import { plainText, segments, sentenceById } from "@/lib/listening/bank";
import { checkBlanks, checkDictation } from "@/lib/listening/check";
import { MODES } from "@/lib/listening/session";

const bodySchema = z.object({
  sentenceId: z.string().max(60),
  mode: z.enum(MODES),
  /** Dictado: el texto; completar: las palabras de cada hueco. */
  answer: z.union([z.string().max(400), z.array(z.string().max(60)).max(6)]),
  attemptNo: z.number().int().min(1).max(50),
  captions: z.boolean().default(false),
  replays: z.number().int().min(0).max(100).default(0),
});

/** Guarda un intento de escucha. El servidor vuelve a revisar la respuesta (no confía en el cliente). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  const { sentenceId, mode, answer, attemptNo, captions, replays } = parsed.data;
  const sentence = await findSentence(profile.id, sentenceId, sentenceById);
  if (!sentence) return NextResponse.json({ error: "Esa frase no existe." }, { status: 404 });

  const text = plainText(sentence.marked);
  let correct: boolean;
  let score: number;
  let response: string;
  let wrong: { said: string; expected: string }[] = [];
  if (mode === "dictado") {
    if (typeof answer !== "string") return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
    const r = checkDictation(answer, text);
    correct = r.correct;
    score = r.score;
    response = answer;
    const missing = r.diff.filter((t) => t.type === "add").map((t) => t.text);
    if (missing.length) wrong = [{ said: r.diff.filter((t) => t.type === "del").map((t) => t.text).join(" "), expected: missing.join(" ") }];
  } else {
    const blanks = segments(sentence.marked).filter((g) => g.blank).map((g) => g.text);
    const answers = Array.isArray(answer) ? answer : [answer];
    const ok = checkBlanks(answers, blanks);
    correct = ok.every(Boolean);
    score = Math.round((ok.filter(Boolean).length / blanks.length) * 100);
    response = answers.join(" | ");
    wrong = blanks.flatMap((exp, i) => (ok[i] ? [] : [{ said: answers[i] ?? "", expected: exp }]));
  }

  await prisma.$transaction([
    prisma.attempt.create({
      data: {
        userId: profile.id,
        module: "LISTENING",
        prompt: text,
        response,
        correct,
        score,
        attemptNo,
        feedback: { sentenceId, mode, captions, replays },
      },
    }),
    // Solo el primer fallo de cada frase va a «errores recurrentes» (no inflar con reintentos).
    ...(!correct && attemptNo === 1 && wrong.length
      ? [
          prisma.errorLog.create({
            data: {
              userId: profile.id,
              module: "LISTENING",
              category: "VOCABULARY",
              original: wrong.map((w) => w.said || "(nada)").join(" / "),
              correction: wrong.map((w) => w.expected).join(" / "),
              explanation: `En «${text}» no entendiste: ${wrong.map((w) => `«${w.expected}»`).join(", ")}.`,
            },
          }),
        ]
      : []),
  ]);
  return NextResponse.json({ correct, score });
}
