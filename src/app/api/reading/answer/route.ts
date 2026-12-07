import { NextResponse } from "next/server";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { findReading } from "@/lib/generated/store";
import { readingTextById } from "@/lib/reading/texts";

const bodySchema = z.object({
  textId: z.string().max(60),
  q: z.number().int().min(0).max(10),
  choice: z.number().int().min(0).max(3),
  attemptNo: z.number().int().min(1).max(10),
});

/** Revisa una respuesta de comprensión lectora (en el servidor) y la guarda. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  const { textId, q, choice, attemptNo } = parsed.data;
  const text = await findReading(profile.id, textId, readingTextById);
  const question = text?.questions[q];
  if (!text || !question) return NextResponse.json({ error: "Esa pregunta no existe." }, { status: 404 });

  const correct = choice === 0;
  await prisma.attempt.create({
    data: {
      userId: profile.id,
      module: "READING",
      prompt: question.q,
      response: question.options[choice],
      correct,
      attemptNo,
      score: correct ? (attemptNo === 1 ? 100 : 50) : 0,
      feedback: { textId, q },
    },
  });
  return NextResponse.json({ correct, explain: correct ? question.explain : null });
}
