"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/auth/user";
import { prisma } from "@/lib/db";

const schema = z.object({
  term: z.string().trim().min(1, "Escribe la palabra en inglés.").max(60, "Máximo 60 caracteres."),
  meaningEs: z.string().trim().min(1, "Escribe el significado en español.").max(120, "Máximo 120 caracteres."),
  example: z.string().trim().max(200, "Máximo 200 caracteres.").optional().default(""),
  category: z.string().trim().max(30).optional().default("Mías"),
});

export type AddCardState = { ok?: string; error?: string };

/** Añade una palabra propia al mazo (p. ej. una que te corrigieron en una llamada). */
export async function addCard(_prev: AddCardState, formData: FormData): Promise<AddCardState> {
  const profile = await requireProfile();
  const parsed = schema.safeParse({ term: formData.get("term"), meaningEs: formData.get("meaningEs"), example: formData.get("example") ?? "", category: formData.get("category") || undefined });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  const { term, meaningEs, example, category } = parsed.data;
  const exists = await prisma.card.findFirst({ where: { userId: profile.id, term: { equals: term, mode: "insensitive" } } });
  if (exists) return { error: `Ya tienes «${term}» en tus tarjetas.` };
  await prisma.card.create({ data: { userId: profile.id, term, meaningEs, example: example || term, category, level: profile.level } });
  revalidatePath("/vocabulario");
  return { ok: `«${term}» añadida. Aparecerá en tu repaso.` };
}
