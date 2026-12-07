"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";

interface Props {
  kind: "LISTENING" | "READING" | "WRITING" | "SCENARIO";
  label: string;
  /** Si se indica, abre el ejercicio nuevo en `${hrefBase}/${id}`; si no, recarga la página. */
  hrefBase?: string;
  /** Se llama antes de recargar (p. ej. para reiniciar la sesión). */
  onDone?: () => void;
  className?: string;
}

/** Pide a la IA un ejercicio nuevo de tu nivel y enfoque. */
export function GenerateButton({ kind, label, hrefBase, onDone, className }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo generar. Inténtalo de nuevo.");
      if (hrefBase) {
        router.push(`${hrefBase}/${data.id}`);
      } else {
        onDone?.();
        router.refresh();
        setLoading(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void generate()}
        disabled={loading}
        className={className ?? "flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand bg-brand-soft px-4 py-3 font-bold text-brand disabled:opacity-60"}
      >
        {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Sparkles className="size-5" aria-hidden="true" />}
        {loading ? "Creando con IA… (unos segundos)" : label}
      </button>
      {error && (
        <p role="alert" className="rounded-2xl bg-bad-soft p-3 text-sm font-semibold text-bad-ink">
          {error}
        </p>
      )}
    </div>
  );
}
