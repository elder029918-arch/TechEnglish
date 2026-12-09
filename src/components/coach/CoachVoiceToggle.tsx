"use client";

import { Megaphone, MegaphoneOff } from "lucide-react";
import { useStoredFlag } from "@/lib/hooks/useStoredFlag";
import { stopSpeaking } from "@/lib/speech";

/** Voz del coach (regaños y felicitaciones habladas). Preferencia compartida por todos los módulos. */
export function useCoachVoice() {
  return useStoredFlag("coach-voice", true);
}

export function CoachVoiceToggle() {
  const [on, setOn] = useCoachVoice();
  return (
    <button
      type="button"
      onClick={() => {
        if (on) void stopSpeaking();
        setOn(!on);
      }}
      aria-pressed={on}
      aria-label={on ? "Silenciar la voz del coach" : "Activar la voz del coach"}
      className={`btn-icon ${on ? "!bg-yellow !text-[#14213d]" : "text-ink-2"}`}
    >
      {on ? <Megaphone className="size-5" aria-hidden="true" /> : <MegaphoneOff className="size-5" aria-hidden="true" />}
    </button>
  );
}
