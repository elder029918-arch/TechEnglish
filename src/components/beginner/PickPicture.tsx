"use client";

import type { Exercise } from "@/lib/beginner/curriculum/types";
import { Choice } from "./Choice";
import { ListenButton } from "./ListenButton";

type Ex = Extract<Exercise, { type: "pick_picture" }>;

export function PickPicture({ ex, value, onChange, locked, ttsRate }: { ex: Ex; value: number | null; onChange: (i: number) => void; locked: boolean; ttsRate: number }) {
  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">¿Cuál es la imagen?</p>
      <div className="flex flex-wrap items-center gap-3">
        <p lang="en" className="display-title text-[40px]">
          {ex.prompt}
        </p>
        <ListenButton text={ex.prompt} rate={ttsRate} />
      </div>
      <Choice name={ex.id} options={ex.options} value={value} onChange={onChange} locked={locked} correct={locked ? ex.answer : null} big columns={2} />
    </div>
  );
}
