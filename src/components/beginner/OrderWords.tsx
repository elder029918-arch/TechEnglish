"use client";

import { useState } from "react";
import type { Exercise } from "@/lib/beginner/curriculum/types";
import { ListenButton } from "./ListenButton";

type Ex = Extract<Exercise, { type: "order_words" }>;

/** Se tocan las fichas para armar la frase; cada ficha es un botón (sirve con teclado y lector de pantalla). */
export function OrderWords({ ex, onChange, locked, ttsRate }: { ex: Ex; onChange: (text: string | null) => void; locked: boolean; ttsRate: number }) {
  const [placed, setPlaced] = useState<number[]>([]);

  function update(next: number[]) {
    setPlaced(next);
    onChange(next.length === ex.tiles.length ? next.map((i) => ex.tiles[i]).join(" ") : null);
  }

  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">Ordena las palabras.</p>
      <p className="display-title text-[30px] leading-tight">{ex.translationEs}</p>
      <ol aria-label="Tu frase" className="flex min-h-16 flex-wrap items-center gap-2 border-b-2 border-dashed border-rule pb-2" lang="en">
        {placed.length === 0 && <li className="text-ink-2">Toca las palabras en orden.</li>}
        {placed.map((tile, pos) => (
          <li key={`${tile}-${pos}`}>
            <button type="button" disabled={locked} onClick={() => update(placed.filter((_, p) => p !== pos))} className="btn-secondary !min-h-12 !bg-warn-soft !text-lg" aria-label={`${ex.tiles[tile]}, quitar de la frase`}>
              {ex.tiles[tile]}
            </button>
          </li>
        ))}
      </ol>
      <ul aria-label="Palabras para elegir" className="flex flex-wrap gap-2" lang="en">
        {ex.tiles.map((t, i) => (
          <li key={`${t}-${i}`}>
            <button type="button" disabled={locked || placed.includes(i)} onClick={() => update([...placed, i])} className="btn-secondary !min-h-12 !text-lg">
              {t}
            </button>
          </li>
        ))}
      </ul>
      {locked && <ListenButton text={ex.answers[0]} rate={ttsRate} />}
    </div>
  );
}
