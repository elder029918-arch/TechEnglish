"use client";

import type { LearnCard } from "@/lib/beginner/curriculum/types";
import { ListenButton } from "./ListenButton";

/** Una tarjeta «Aprende»: palabras con su emoji, su significado y su audio. */
export function LearnCards({ card, index, total, ttsRate }: { card: LearnCard; index: number; total: number; ttsRate: number }) {
  return (
    <section aria-labelledby="aprende-titulo" className="sheet space-y-4 p-4">
      <header>
        <p className="hand text-[20px]">Aprende {total > 1 && `(${index + 1} de ${total})`}</p>
        <h2 id="aprende-titulo" className="display-title text-[32px]">
          {card.title}
        </h2>
      </header>
      <ul className="ruled">
        {card.items.map((it) => (
          <li key={it.en} className="flex items-center gap-3 py-2">
            <span aria-hidden="true" className="w-12 shrink-0 text-center text-3xl">
              {it.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span lang="en" className="block text-xl leading-tight font-black">
                {it.en}
              </span>
              <span className="block text-ink-2">{it.es}</span>
            </span>
            <ListenButton text={it.en} rate={ttsRate} className="btn-secondary !px-3" />
          </li>
        ))}
      </ul>
      {card.explanationEs && <p className="note-ink p-3 leading-snug">{card.explanationEs}</p>}
    </section>
  );
}
