"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import type { Exercise } from "@/lib/beginner/curriculum/types";
import { listen, SpeechError, stopSpeaking, type Listening } from "@/lib/speech";
import { ListenButton } from "./ListenButton";

type Ex = Extract<Exercise, { type: "speak" }>;

/** Se oye el modelo y se repite con el micrófono. «Ahora no puedo hablar» lo salta sin penalización. */
export function SpeakExercise({ ex, onChange, onSkip, locked, ttsRate }: { ex: Ex; onChange: (transcript: string | null) => void; onSkip: () => void; locked: boolean; ttsRate: number }) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Listening | null>(null);

  useEffect(
    () => () => {
      rec.current?.stop();
    },
    [],
  );

  async function record() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    setError(null);
    await stopSpeaking();
    setListening(true);
    setHeard("");
    onChange(null);
    const l = listen((partial) => setHeard(partial));
    rec.current = l;
    try {
      const transcript = await l.result;
      setHeard(transcript);
      if (!transcript) setError("No te escuché. Toca el micrófono y repite en voz alta.");
      onChange(transcript || null);
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono.");
    } finally {
      setListening(false);
      rec.current = null;
    }
  }

  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">Escucha y repite en voz alta.</p>
      <p lang="en" className="display-title text-[38px] leading-tight">
        {ex.text}
      </p>
      <div className="flex flex-wrap gap-2">
        <ListenButton text={ex.text} rate={ttsRate} />
        <ListenButton text={ex.text} rate={0.7} label="Más despacio" />
      </div>
      <button
        type="button"
        onClick={() => void record()}
        disabled={locked}
        aria-pressed={listening}
        className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-[4px_12px_6px_10px] border-2 border-line px-4 py-3 text-lg font-bold ${listening ? "animate-pulse bg-[#d7262c] text-white" : "bg-yellow text-[#14213d]"}`}
      >
        {listening ? <Square className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
        {listening ? "Escuchando… toca para terminar" : heard ? "Grabar otra vez" : "Grabar mi voz"}
      </button>
      {heard && (
        <p className="text-sm text-ink-2">
          Se entendió: <span lang="en" className="italic">«{heard}»</span>
        </p>
      )}
      {error && (
        <p role="alert" className="note-warn p-3 text-sm">
          {error}
        </p>
      )}
      <button type="button" onClick={onSkip} disabled={locked} className="btn-secondary w-full">
        Ahora no puedo hablar
      </button>
    </div>
  );
}
