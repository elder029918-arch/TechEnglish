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
      <fieldset className="grid grid-cols-2 gap-1 rounded-hand-sm border-2 border-line bg-bg p-1">
        <legend className="sr-only">¿Qué quieres hacer?</legend>
        {(["signin", "signup"] as const).map((m) => (
          <label
            key={m}
            className={`flex min-h-11 cursor-pointer items-center justify-center rounded-[3px_8px_4px_7px] px-3 py-2 text-center text-sm font-bold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ink ${
              mode === m ? "bg-ink text-on-ink" : "text-ink-2"
            }`}
          >
            <input type="radio" name="modeRadio" className="sr-only" checked={mode === m} onChange={() => setMode(m)} />
            {m === "signin" ? "Iniciar sesión" : "Crear cuenta"}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="email" className="block text-sm font-bold">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field mt-1.5" />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-bold">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          aria-describedby="password-ayuda"
          className="field mt-1.5"
        />
        <p id="password-ayuda" className="mt-1 text-sm text-ink-2">Mínimo 8 caracteres.</p>
      </div>
      <div aria-live="polite">
        {state.error && <p role="alert" className="note-bad animate-shake p-3 text-sm font-semibold">{state.error}</p>}
        {state.message && <p className="note-ok p-3 text-sm font-semibold">{state.message}</p>}
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Un momento…" : mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
      </button>
    </form>
  );
}
