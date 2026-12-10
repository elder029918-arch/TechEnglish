"use client";

import type { Exercise } from "@/lib/beginner/curriculum/types";
import { Choice } from "./Choice";

type Ex = Extract<Exercise, { type: "fill_blank" }>;

export function FillBlank({ ex, value, onChange, locked }: { ex: Ex; value: number | null; onChange: (i: number) => void; locked: boolean }) {
  const [before, after] = ex.sentence.split("___");
  const filled = value !== null ? ex.options[value] : null;
  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">Completa la frase.</p>
      <p lang="en" className="display-title text-[32px] leading-snug">
        {before}
        <span className="mx-1 inline-block min-w-16 border-b-4 border-dashed border-ink px-1 text-center">{filled ?? <span aria-label="hueco">&nbsp;</span>}</span>
        {after}
      </p>
      {ex.hintEs && <p className="text-ink-2">{ex.hintEs}</p>}
      <Choice name={ex.id} options={ex.options} value={value} onChange={onChange} locked={locked} correct={locked ? ex.answer : null} lang="en" />
    </div>
  );
}
