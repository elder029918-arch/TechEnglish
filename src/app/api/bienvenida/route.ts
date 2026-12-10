import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { onboardingPatch } from "@/lib/beginner/profile";
import { prisma } from "@/lib/db";

const bodySchema = z.object({
  age: z.number().int().min(6).max(99),
  knowledge: z.enum(["CERO", "INTERMEDIO", "MEDIO", "AVANZADO"]),
});

/** Primera pregunta de la app: edad y cuánto inglés sabes. Aplica los valores iniciales una sola vez. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Escribe una edad entre 6 y 99 y elige una opción." }, { status: 400 });
  if (profile.placedAt) return NextResponse.json({ error: "Ya hiciste esta pregunta. Puedes cambiar tu edad en Perfil." }, { status: 409 });

  const { age, knowledge } = parsed.data;
  await prisma.profile.update({ where: { id: profile.id }, data: onboardingPatch(age, knowledge, new Date()) });
  revalidatePath("/", "layout");
  return NextResponse.json({ next: knowledge === "CERO" ? "/principiante" : "/evaluacion" });
}
