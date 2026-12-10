"use client";

import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";

/** Botón «Escuchar»: el audio solo suena al tocarlo, nunca al cargar la pantalla. */
export function ListenButton({ text, rate = 1, label = "Escuchar", className = "btn-secondary" }: { text: string; rate?: number; label?: string; className?: string }) {
  return (
    <button type="button" onClick={() => void speak(text, rate, "en")} className={className} aria-label={`${label}: ${text}`}>
      <Volume2 className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}
