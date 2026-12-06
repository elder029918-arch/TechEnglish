import "server-only";
import { createClient } from "@/lib/supabase/server";
import { ensureProfile } from "./user";

/** Para rutas /api: devuelve el perfil o null (sin redirigir). */
export async function apiProfile() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (!sub) return null;
  return ensureProfile({ id: sub, email: (data.claims.email as string | undefined) ?? "" });
}
