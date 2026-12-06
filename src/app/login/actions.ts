"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/safeNext";

export interface AuthState {
  error?: string;
  message?: string;
}

const credentials = z.object({
  email: z.email("Escribe un correo válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  user_already_exists: "Ya existe una cuenta con ese correo. Inicia sesión.",
  email_not_confirmed: "Confirma tu correo antes de iniciar sesión (revisa tu bandeja de entrada).",
  weak_password: "La contraseña es demasiado débil.",
};

export async function authenticate(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const mode = formData.get("mode") === "signup" ? "signup" : "signin";
  const supabase = await createClient();
  const { data, error } =
    mode === "signup"
      ? await supabase.auth.signUp({
          ...parsed.data,
          // El enlace del correo de confirmación vuelve a esta misma app (local, Netlify o Android).
          options: { emailRedirectTo: `${await requestOrigin()}/auth/callback` },
        })
      : await supabase.auth.signInWithPassword(parsed.data);

  if (error) return { error: AUTH_ERRORS[error.code ?? ""] ?? `No se pudo continuar: ${error.message}` };
  if (mode === "signup" && !data.session) {
    return { message: "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión." };
  }
  redirect(safeNext(formData.get("next")));
}

async function requestOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
