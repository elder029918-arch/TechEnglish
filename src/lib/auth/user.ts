import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";

export interface CurrentUser {
  id: string;
  email: string;
}

/** Usuario autenticado (verificado con getClaims) o redirección a /login. */
export const requireUser = cache(async (): Promise<CurrentUser> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");
  return { id: claims.sub, email: (claims.email as string | undefined) ?? "" };
});

/**
 * Devuelve el perfil, creándolo la primera vez. La inserción es atómica
 * (ON CONFLICT DO NOTHING) para soportar renders concurrentes.
 */
export async function ensureProfile(user: CurrentUser) {
  await prisma.profile.createMany({ data: [{ id: user.id, email: user.email }], skipDuplicates: true });
  return prisma.profile.findUniqueOrThrow({ where: { id: user.id } });
}

/** Perfil del usuario actual, deduplicado por petición. */
export const requireProfile = cache(async () => ensureProfile(await requireUser()));
