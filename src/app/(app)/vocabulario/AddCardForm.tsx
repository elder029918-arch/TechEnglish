"use client";
import { useActionState } from "react";
import { Plus } from "lucide-react";
import { addCard, type AddCardState } from "./actions";

const field = "mt-1 w-full rounded-2xl border border-edge bg-card px-4 py-3";

export function AddCardForm() {
  const [state, action, pending] = useActionState<AddCardState, FormData>(addCard, {});
  return (
    <details className="rounded-3xl bg-card p-4 shadow-soft">
      <summary className="flex cursor-pointer items-center gap-2 font-bold">
        <Plus className="size-5 text-brand" aria-hidden="true" /> Añadir una palabra propia
      </summary>
      <form action={action} className="mt-3 space-y-3">
        <div>
          <label htmlFor="term" className="font-semibold">Palabra en inglés</label>
          <input id="term" name="term" required maxLength={60} autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor="meaningEs" className="font-semibold">Significado en español</label>
          <input id="meaningEs" name="meaningEs" required maxLength={120} autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor="example" className="font-semibold">Ejemplo en inglés (opcional)</label>
          <input id="example" name="example" maxLength={200} autoComplete="off" className={field} placeholder="Incluye la palabra para practicarla en contexto" />
        </div>
        <button type="submit" disabled={pending} className="rounded-2xl bg-brand px-4 py-2.5 font-bold text-white shadow-brand disabled:opacity-50">
          {pending ? "Guardando…" : "Añadir"}
        </button>
        {state.ok && <p role="status" className="animate-pop font-semibold text-ok-ink">{state.ok}</p>}
        {state.error && <p role="alert" className="animate-shake font-semibold text-bad-ink">{state.error}</p>}
      </form>
    </details>
  );
}
