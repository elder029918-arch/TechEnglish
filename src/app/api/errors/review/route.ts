import { NextResponse } from "next/server";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { checkDictation } from "@/lib/listening/check";
import { recordReview } from "@/lib/review/queue";

const bodySchema = z.object({
  errorId: z.string().uuid(),
  answer: z.string().trim().min(1, "Responde primero.").max(400),
  attemptNo: z.number().int().min(1).max(50),
  mode: z.enum(["elige", "escribe"]),
});

/** Revisa (en el servidor) la corrección de un error propio y actualiza su repaso. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Petición inválida." }, { status: 400 });
  const { errorId, answer, attemptNo, mode } = parsed.data;

  const err = await prisma.errorLog.findFirst({ where: { id: errorId, userId: profile.id }, select: { correction: true } });
  if (!err) return NextResponse.json({ error: "Ese error no existe." }, { status: 404 });
  const correct = checkDictation(answer, err.correction).correct;
  const result = await recordReview(profile.id, errorId, correct, attemptNo);
  if (!result) return NextResponse.json({ error: "Ese error no existe." }, { status: 404 });

  await prisma.attempt.create({
    data: { userId: profile.id, module: "REVIEW", prompt: result.err.original, response: answer, correct, attemptNo, feedback: { errorId, mode } },
  });
  return NextResponse.json({
    correct,
    mastered: result.mastered,
    explanation: result.err.explanation,
    // La respuesta correcta solo se revela al acertar o cuando ya se intentó varias veces.
    correction: correct || attemptNo >= profile.maxAttempts ? result.err.correction : null,
  });
}
