import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { prisma } from "@/lib/db";
import { callMinutes } from "@/lib/conversation/feedback";

const MODULES = ["CONVERSATION", "LISTENING", "WRITING", "READING", "VOCABULARY", "PRONUNCIATION", "INTERVIEW", "EXAM", "REVIEW", "CHALLENGE", "LESSON"] as const;

const bodySchema = z.object({
  module: z.enum(MODULES),
  startedAt: z.number().int().positive(),
  /** Minutos activos medidos en el cliente (se descuenta el tiempo con la app en segundo plano). */
  activeMs: z.number().int().min(0).optional(),
});

/** Registra minutos de estudio de cualquier módulo (cuentan para la meta diaria y la racha). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró." }, { status: 401 });
  // sendBeacon manda texto plano: se parsea a mano.
  const raw = await request.text().catch(() => "");
  let json: unknown = null;
  try {
    json = JSON.parse(raw);
  } catch {
    json = null;
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });

  const { module, startedAt, activeMs } = parsed.data;
  const now = Date.now();
  const end = activeMs !== undefined ? Math.min(now, startedAt + activeMs) : now;
  const minutes = callMinutes(startedAt, end);
  if (minutes > 0) {
    await prisma.studySession.create({ data: { userId: profile.id, module, minutes, startedAt: new Date(startedAt) } });
    revalidatePath("/", "layout");
  }
  return NextResponse.json({ minutes });
}
