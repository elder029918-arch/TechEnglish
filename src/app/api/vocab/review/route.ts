import { NextResponse } from "next/server";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { review } from "@/lib/vocab/sm2";

const bodySchema = z.object({
  cardId: z.string().uuid(),
  quality: z.number().int().min(0).max(5),
  /** Respuestas equivocadas que escribió antes de acertar (para «errores recurrentes»). */
  wrongAnswers: z.array(z.string().max(80)).max(20).default([]),
});

/** Guarda un repaso: el servidor calcula SM-2 con el estado guardado (no confía en el cliente). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  const { cardId, quality, wrongAnswers } = parsed.data;

  const card = await prisma.card.findFirst({ where: { id: cardId, userId: profile.id } });
  if (!card) return NextResponse.json({ error: "Esa tarjeta no existe." }, { status: 404 });

  const next = review(card, quality);
  const wrong = wrongAnswers.map((w) => w.trim()).filter(Boolean);
  await prisma.$transaction([
    prisma.card.update({ where: { id: card.id }, data: next }),
    prisma.review.create({ data: { cardId: card.id, userId: profile.id, quality } }),
    ...(wrong.length
      ? [
          prisma.errorLog.create({
            data: {
              userId: profile.id,
              module: "VOCABULARY",
              category: "VOCABULARY",
              original: wrong.join(" / "),
              correction: card.term,
              explanation: `«${card.term}» significa «${card.meaningEs}».`,
            },
          }),
        ]
      : []),
  ]);
  return NextResponse.json({ interval: next.interval, dueAt: next.dueAt.toISOString(), repetitions: next.repetitions });
}
