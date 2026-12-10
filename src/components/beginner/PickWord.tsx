"use client";

import type { Exercise } from "@/lib/beginner/curriculum/types";
import { Choice } from "./Choice";
import { ListenButton } from "./ListenButton";

type Ex = Extract<Exercise, { type: "pick_word" }>;

export function PickWord({ ex, value, onChange, locked, ttsRate }: { ex: Ex; value: number | null; onChange: (i: number) => void; locked: boolean; ttsRate: number }) {
  const fromEnglish = ex.promptLang === "en";
  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">{fromEnglish ? "¿Qué significa?" : "¿Cómo se dice en inglés?"}</p>
      <div className="flex flex-wrap items-center gap-3">
        <p lang={ex.promptLang} className="display-title text-[34px] leading-tight">
          {ex.prompt}
        </p>
        {fromEnglish && <ListenButton text={ex.prompt} rate={ttsRate} />}
      </div>
      <Choice name={ex.id} options={ex.options} value={value} onChange={onChange} locked={locked} correct={locked ? ex.answer : null} lang={fromEnglish ? "es" : "en"} />
    </div>
  );
}
