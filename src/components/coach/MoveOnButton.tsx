"use client";

import { ArrowRight } from "lucide-react";

/**
 * Salida tras varios intentos: repetir sin fin desespera y ya no enseña.
 * El error queda guardado y vuelve en el repaso.
 */
export function MoveOnButton({ onClick, attempts, note = "Este error queda guardado y volverá en tu repaso." }: { onClick: () => void; attempts: number; note?: string }) {
  return (
    <div className="note-ink space-y-2 p-4 text-sm">
      <p>
        Llevas {attempts} intentos. Si ya entendiste la corrección, puedes seguir. {note}
      </p>
      <button type="button" onClick={onClick} className="btn-secondary">
        Seguir adelante <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
