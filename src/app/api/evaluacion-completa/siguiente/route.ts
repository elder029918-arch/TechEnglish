import { NextResponse } from "next/server";
import { apiProfile } from "@/lib/auth/apiUser";
import { nextSchema } from "@/lib/assessment/fullApi";
import { FULL_ITEMS } from "@/lib/assessment/fullBank";
import { nextItems, publicItem, receptiveLevel, writingTaskFor } from "@/lib/assessment/fullEngine";

/** Evaluación completa: siguientes preguntas según lo respondido (adaptativa). */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = nextSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Respuestas inválidas." }, { status: 400 });
  const answers = Object.fromEntries(Object.entries(parsed.data.answers).filter(([id]) => FULL_ITEMS.some((i) => i.id === id)));
  const { level, items } = nextItems(answers, parsed.data.seed);
  // No se dice qué nivel se está midiendo (para no influir en las respuestas).
  if (!level) return NextResponse.json({ done: true, items: [], writingTask: writingTaskFor(receptiveLevel(answers)) });
  return NextResponse.json({ done: false, items: items.map((i) => publicItem(i, parsed.data.seed)) });
}
