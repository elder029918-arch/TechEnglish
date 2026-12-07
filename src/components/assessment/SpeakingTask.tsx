"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Keyboard, Languages, Mic, RotateCcw, Square, Volume2 } from "lucide-react";
import type { SpeakingAnswer, SpeakingPrompt } from "@/lib/assessment/speaking";
import { canRecognize, listen, speak, SpeechError, stopSpeaking, type Listening } from "@/lib/speech";

const noopSubscribe = () => () => {};

interface Props {
  prompts: SpeakingPrompt[];
  ttsRate: number;
  /** Se llama al terminar todas las preguntas (o al omitir la parte hablada). */
  onDone: (answers: SpeakingAnswer[]) => void;
  disabled?: boolean;
  doneLabel?: string;
}

/**
 * Parte hablada de una evaluación: escuchas la pregunta, respondes en voz alta y la IA
 * evalúa la transcripción. Sin micrófono se puede escribir (cuenta como escrito).
 */
export function SpeakingTask({ prompts, ttsRate, onDone, disabled = false, doneLabel = "Continuar" }: Props) {
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<SpeakingAnswer[]>([]);
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [recording, setRecording] = useState(false);
  const [showEs, setShowEs] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Listening | null>(null);
  const startedAt = useRef(0);
  const seconds = useRef(0);
  const prompt = prompts[index];
  const typing = mode === "text" || !voiceOk;

  useEffect(() => () => {
    rec.current?.stop();
    void stopSpeaking();
  }, []);

  async function record() {
    if (recording) {
      rec.current?.stop();
      return;
    }
    setError(null);
    await stopSpeaking();
    setText("");
    setRecording(true);
    startedAt.current = Date.now();
    const l = listen((partial) => setText(partial));
    rec.current = l;
    try {
      const said = await l.result;
      seconds.current = Math.round((Date.now() - startedAt.current) / 1000);
      setText(said);
      if (!said) setError("No te escuché. Toca el micrófono y responde en inglés (aunque sea poco).");
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono. Puedes escribir tu respuesta.");
      setMode("text");
    } finally {
      setRecording(false);
      rec.current = null;
    }
  }

  function save(skip = false) {
    const answer: SpeakingAnswer = { id: prompt.id, transcript: skip ? "" : text.trim(), seconds: typing ? 0 : seconds.current, mode: typing ? "text" : "voice" };
    const all = [...answers, answer];
    setAnswers(all);
    setText("");
    setShowEs(false);
    setError(null);
    seconds.current = 0;
    void stopSpeaking();
    if (index + 1 < prompts.length) setIndex(index + 1);
    else onDone(all);
  }

  if (!prompt) return null;
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-ink-2">
        Pregunta {index + 1} de {prompts.length} · responde en voz alta, con calma. Puedes hacer pausas.
      </p>
      <section className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
        <p className="text-xl font-bold leading-snug" lang="en" data-testid="pregunta-hablada">
          {prompt.question}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void speak(prompt.question, Math.min(ttsRate, 0.9))} className="flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1.5 text-sm font-bold text-brand">
            <Volume2 className="size-4" aria-hidden="true" /> Escuchar
          </button>
          <button type="button" onClick={() => setShowEs((v) => !v)} aria-pressed={showEs} className="flex items-center gap-1 rounded-full bg-bg px-3 py-1.5 text-sm font-bold text-ink-2">
            <Languages className="size-4" aria-hidden="true" /> {showEs ? "Ocultar" : "¿Qué pregunta?"}
          </button>
        </div>
        {showEs && <p className="text-sm italic text-ink-2">{prompt.es}</p>}
      </section>

      {typing ? (
        <div>
          <label htmlFor="respuesta-hablada" className="font-semibold">
            Tu respuesta en inglés (escrita)
          </label>
          <textarea
            id="respuesta-hablada"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={2000}
            disabled={disabled}
            className="mt-1 w-full rounded-2xl border border-edge bg-card p-4 shadow-soft"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => void record()}
            disabled={disabled}
            aria-pressed={recording}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-lg font-bold text-white shadow-brand ${recording ? "animate-pulse bg-bad" : "bg-brand"}`}
          >
            {recording ? <Square className="size-6" aria-hidden="true" /> : text ? <RotateCcw className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
            {recording ? "Escuchando… toca para terminar" : text ? "Grabar de nuevo" : "Responder hablando"}
          </button>
          {text && (
            <p className="rounded-2xl bg-card p-4 shadow-soft" aria-live="polite">
              <span className="block text-xs font-bold uppercase tracking-wide text-ink-2">Se entendió</span>
              <span lang="en">«{text}»</span>
            </p>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-bad-soft p-3 font-semibold text-bad-ink">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={() => save()}
        disabled={disabled || recording || words < 1}
        className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand disabled:opacity-40"
      >
        {index + 1 < prompts.length ? "Siguiente pregunta" : doneLabel}
      </button>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={() => save(true)} disabled={disabled || recording} className="font-semibold text-ink-2 underline">
          No sé qué decir (saltar)
        </button>
        {voiceOk && (
          <button type="button" onClick={() => setMode(typing ? "voice" : "text")} disabled={recording} className="flex items-center gap-1 font-semibold text-brand">
            {typing ? <Mic className="size-4" aria-hidden="true" /> : <Keyboard className="size-4" aria-hidden="true" />}
            {typing ? "Prefiero hablar" : "Prefiero escribir"}
          </button>
        )}
      </div>
    </div>
  );
}
