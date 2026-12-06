import { NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { callMinutes } from "@/lib/conversation/feedback";

const finishSchema = z.object({ startedAt: z.number().int().positive() });

/** Registra el tiempo de la llamada como sesión de estudio (cuenta para minutos y racha). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });

  const parsed = finishSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });

  const now = Date.now();
  const minutes = callMinutes(parsed.data.startedAt, now);
  if (minutes > 0) {
    await prisma.studySession.create({
      data: { userId: profile.id, module: "CONVERSATION", minutes, startedAt: new Date(parsed.data.startedAt) },
    });
    revalidatePath("/", "layout");
  }
  return NextResponse.json({ minutes });
}
