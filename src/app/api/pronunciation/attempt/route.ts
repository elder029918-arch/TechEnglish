import { NextResponse } from "next/server";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { findSentence } from "@/lib/generated/store";
import { plainText, sentenceById } from "@/lib/listening/bank";
import { scorePronunciation } from "@/lib/pronunciation/score";

const bodySchema = z.object({
  sentenceId: z.string().max(60),
  transcript: z.string().max(400),
  attemptNo: z.number().int().min(1).max(50),
  skipped: z.boolean().default(false),
});

/** Califica (en el servidor) lo que entendió el reconocedor de voz y guarda el intento. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  const { sentenceId, transcript, attemptNo, skipped } = parsed.data;
  const sentence = await findSentence(profile.id, sentenceId, sentenceById);
  if (!sentence) return NextResponse.json({ error: "Esa frase no existe." }, { status: 404 });

  const text = plainText(sentence.marked);
  const result = scorePronunciation(transcript, text, profile.severity);
  const correct = result.passed && !skipped;
  await prisma.$transaction([
    prisma.attempt.create({
      data: {
        userId: profile.id,
        module: "PRONUNCIATION",
        prompt: text,
        response: transcript,
        correct,
        score: result.score,
        attemptNo,
        // «captions» = true si la saltó: no cuenta como dominada.
        feedback: { sentenceId, missed: result.missed, captions: skipped },
      },
    }),
    ...(!result.passed && attemptNo === 1 && result.missed.length && transcript
      ? [
          prisma.errorLog.create({
            data: {
              userId: profile.id,
              module: "PRONUNCIATION",
              category: "PRONUNCIATION",
              original: transcript.slice(0, 200),
              correction: result.missed.join(", "),
              explanation: `El reconocedor no entendió: ${result.missed.map((w) => `«${w}»`).join(", ")}.`,
            },
          }),
        ]
      : []),
  ]);
  return NextResponse.json(result);
}
