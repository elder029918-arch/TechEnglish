"use client";

import type { Exercise } from "@/lib/beginner/curriculum/types";
import { ListenButton } from "./ListenButton";

type Ex = Extract<Exercise, { type: "listen_type" }>;

export function ListenType({ ex, value, onChange, locked, ttsRate }: { ex: Ex; value: string; onChange: (v: string) => void; locked: boolean; ttsRate: number }) {
  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">Escucha y escribe la palabra.</p>
      <div className="flex flex-wrap gap-2">
        <ListenButton text={ex.audio} rate={ttsRate} />
        <ListenButton text={ex.audio} rate={0.7} label="Más despacio" />
      </div>
      <label className="block">
        <span className="sr-only">Escribe la palabra que oíste</span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={locked}
          lang="en"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Escríbela aquí"
          className="field text-2xl"
        />
      </label>
    </div>
  );
}
