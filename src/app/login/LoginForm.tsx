"use client";
import { useActionState, useState } from "react";
import { authenticate, type AuthState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="mode" value={mode} />
      <fieldset className="grid grid-cols-2 gap-1 rounded-2xl bg-bg p-1">
        <legend className="sr-only">¿Qué quieres hacer?</legend>
        {(["signin", "signup"] as const).map((m) => (
          <label
            key={m}
            className={`cursor-pointer rounded-xl px-3 py-2.5 text-center text-sm font-bold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand ${
              mode === m ? "bg-card text-brand shadow-soft" : "text-ink-2"
            }`}
          >
            <input type="radio" name="modeRadio" className="sr-only" checked={mode === m} onChange={() => setMode(m)} />
            {m === "signin" ? "Iniciar sesión" : "Crear cuenta"}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="email" className="block text-sm font-semibold">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="mt-1.5 w-full rounded-2xl border border-edge bg-bg px-4 py-3" />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          aria-describedby="password-ayuda"
          className="mt-1.5 w-full rounded-2xl border border-edge bg-bg px-4 py-3"
        />
        <p id="password-ayuda" className="mt-1 text-sm text-ink-2">Mínimo 8 caracteres.</p>
      </div>
      <div aria-live="polite">
        {state.error && <p role="alert" className="animate-shake rounded-2xl bg-bad-soft p-3 text-sm font-semibold text-bad-ink">{state.error}</p>}
        {state.message && <p className="rounded-2xl bg-ok-soft p-3 text-sm font-semibold text-ok-ink">{state.message}</p>}
      </div>
      <button type="submit" disabled={pending} className="w-full rounded-2xl bg-brand px-4 py-4 font-bold text-white shadow-brand transition-transform active:scale-[0.98] disabled:opacity-60">
        {pending ? "Un momento…" : mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
      </button>
    </form>
  );
}
