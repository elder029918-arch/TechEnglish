import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiProfile } from "@/lib/auth/apiUser";
import { saveLesson } from "@/lib/beginner/save";

const bodySchema = z.object({
  lessonId: z.string().min(1).max(20),
  results: z.array(z.object({ exerciseId: z.string().min(1).max(40), correct: z.boolean(), attemptNo: z.number().int().min(1).max(50) })).min(1).max(200),
  minutes: z.number().min(0).max(60),
});

/** Guarda una lección o prueba del camino principiante. El servidor recalcula estrellas y aprobado. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });

  const outcome = await saveLesson(profile, parsed.data);
  if (outcome.status === 200) revalidatePath("/", "layout");
  return NextResponse.json(outcome.body, { status: outcome.status });
}
