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
      <fieldset className="grid grid-cols-2 overflow-hidden rounded-md border border-rule">
        <legend className="sr-only">¿Qué quieres hacer?</legend>
        {(["signin", "signup"] as const).map((m) => (
          <label
            key={m}
            className={`cursor-pointer px-3 py-2 text-center has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-line ${
              mode === m ? "bg-ink font-semibold text-white" : "bg-panel text-ink-soft"
            }`}
          >
            <input type="radio" name="modeRadio" className="sr-only" checked={mode === m} onChange={() => setMode(m)} />
            {m === "signin" ? "Iniciar sesión" : "Crear cuenta"}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="email" className="block font-semibold">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="mt-1 w-full rounded-md border border-rule bg-panel px-3 py-2" />
      </div>
      <div>
        <label htmlFor="password" className="block font-semibold">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          aria-describedby="password-ayuda"
          className="mt-1 w-full rounded-md border border-rule bg-panel px-3 py-2"
        />
        <p id="password-ayuda" className="mt-1 text-sm text-ink-soft">Mínimo 8 caracteres.</p>
      </div>
      <div aria-live="polite">
        {state.error && <p role="alert" className="rounded-md bg-alert-soft p-3 text-danger">{state.error}</p>}
        {state.message && <p className="rounded-md bg-line-soft p-3">{state.message}</p>}
      </div>
      <button type="submit" disabled={pending} className="w-full rounded-md bg-line px-4 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "Un momento…" : mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
      </button>
    </form>
  );
}
