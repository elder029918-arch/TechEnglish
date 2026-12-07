"use client";

import { clearProgress, useResume } from "@/lib/hooks/useResume";
import { useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2, ClipboardCheck, Eye, Headphones, Mic, PenLine, Square, Volume2 } from "lucide-react";
import type { PublicItem } from "@/lib/placement/bank";
import type { LevelScore } from "@/lib/placement/scoring";
import type { WritingEval } from "@/lib/placement/writing";
import { SPEAKING_PROMPTS, type SpeakingAnswer, type SpeakingEval } from "@/lib/assessment/speaking";
import { SpeakingTask } from "@/components/assessment/SpeakingTask";
import { goalFor, LEVEL_INFO, type Level } from "@/lib/levels";
import { canRecognize, listen, speak, SpeechError, stopSpeaking, type Listening } from "@/lib/speech";

type Step = "intro" | "questions" | "speaking" | "writing" | "sending" | "result";

interface Result {
  scores: LevelScore[];
  total: { correct: number; total: number };
  objective: Level;
  writing: WritingEval | null;
  speaking?: SpeakingEval | null;
  level: Level;
  /** Antes de A1: empieza en A1 con el modo fácil activado. */
  beginner?: boolean;
}

interface Props {
  items: PublicItem[];
  task: { customerMessage: string; instructions: string };
  retake: boolean;
  ttsRate: number;
}

const noopSubscribe = () => () => {};
const SKIP = -1;

export function PlacementTest({ items, task, retake, ttsRate }: Props) {
  const [step, setStep] = useState<Step>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [choice, setChoice] = useState<number | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [writing, setWriting] = useState("");
  const [speaking, setSpeaking] = useState<SpeakingAnswer[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dictating, setDictating] = useState(false);
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => false);
  const [startedAt, setStartedAt] = useState(0);
  const listening = useRef<Listening | null>(null);

  // Si la app se recarga a mitad de la prueba, se sigue donde ibas.
  const inProgress = step === "questions" || step === "speaking" || step === "writing";
  useResume("evaluacion", inProgress ? { step, index, answers, writing, speaking, startedAt } : null, (s) => {
    setSpeaking(s.speaking ?? []);
    if (!items[s.index]) return;
    setStartedAt(s.startedAt);
    setIndex(s.index);
    setAnswers(s.answers);
    setWriting(s.writing);
    setStep(s.step);
  });

  const item = items[index];
  const grammarCount = items.filter((i) => i.kind === "grammar").length;
  const listeningCount = items.length - grammarCount;

  function start() {
    setStartedAt(Date.now());
    setStep("questions");
  }

  function show(i: number) {
    setIndex(i);
    setChoice(null);
    setShowTranscript(false);
    const next = items[i];
    // Se llama desde un clic, así que el navegador permite reproducir el audio.
    if (next.kind === "listening" && next.audio) void speak(next.audio, ttsRate);
  }

  function next() {
    if (choice === null) return;
    const updated = choice === SKIP ? answers : { ...answers, [item.id]: choice };
    setAnswers(updated);
    void stopSpeaking();
    if (index + 1 < items.length) show(index + 1);
    else setStep("speaking");
  }

  async function dictate() {
    if (dictating) {
      listening.current?.stop();
      return;
    }
    setError(null);
    setDictating(true);
    const l = listen();
    listening.current = l;
    try {
      const text = await l.result;
      if (text) setWriting((w) => (w ? `${w.trimEnd()} ${text}` : text));
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono.");
    } finally {
      setDictating(false);
      listening.current = null;
    }
  }

  async function submit(text: string) {
    setError(null);
    setStep("sending");
    try {
      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, writing: text, speaking, startedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as Result & { error?: string };
      if (!res.ok || !data.level) {
        setError(data.error ?? "No se pudo calificar la evaluación. Inténtalo otra vez.");
        setStep("writing");
        return;
      }
      setResult(data);
      clearProgress("evaluacion");
      setStep("result");
      void speak(data.beginner ? "Empiezas desde lo más básico. Activamos el modo fácil para ayudarte." : `Tu nivel es ${data.level}. ${LEVEL_INFO[data.level].name}.`, 1, "es");
    } catch {
      setError("Sin conexión. Revisa tu internet e inténtalo otra vez.");
      setStep("writing");
    }
  }

  if (step === "intro") {
    return (
      <div className="space-y-5">
        <section className="bg-hero rounded-3xl p-6 text-white shadow-brand">
          <ClipboardCheck className="size-10" aria-hidden="true" />
          <h1 className="mt-3 text-[26px] font-extrabold leading-tight">{retake ? "Repetir la evaluación de nivel" : "Antes de empezar, midamos tu nivel"}</h1>
          <p className="mt-2 opacity-90">
            Inglés general (no técnico): así tu plan arranca desde donde realmente estás, desde «empiezo de cero» hasta C1.
          </p>
        </section>
        <ol className="space-y-3">
          {[
            { icon: <CheckCircle2 className="size-5" aria-hidden="true" />, t: "Gramática y vocabulario", d: `${grammarCount} preguntas cortas de opción múltiple.` },
            { icon: <Headphones className="size-5" aria-hidden="true" />, t: "Escucha", d: `${listeningCount} audios de situaciones cotidianas.` },
            { icon: <Mic className="size-5" aria-hidden="true" />, t: "Parte hablada", d: "Respondes 2 preguntas en voz alta; la IA evalúa cómo hablas." },
            { icon: <PenLine className="size-5" aria-hidden="true" />, t: "Escritura", d: "Te presentas en un mensaje corto; la IA evalúa tu nivel y te explica en español." },
          ].map((p) => (
            <li key={p.t} className="flex gap-3 rounded-3xl bg-card p-4 shadow-soft">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">{p.icon}</span>
              <span>
                <span className="block font-bold">{p.t}</span>
                <span className="block text-sm text-ink-2">{p.d}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-ink-2">Unos 15 minutos. Si no sabes una respuesta, elige «No lo sé»: adivinar solo daría un nivel equivocado.</p>
        <button type="button" onClick={start} className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand active:scale-[0.98]">
          Empezar evaluación
        </button>
      </div>
    );
  }

  if (step === "questions") {
    const progress = Math.round((index / items.length) * 100);
    const isListening = item.kind === "listening";
    return (
      <div className="space-y-5">
        <div>
          <div className="flex justify-between text-sm font-semibold text-ink-2">
            <span>{isListening ? "Escucha" : "Gramática y vocabulario"}</span>
            <span>
              {index + 1} / {items.length}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la evaluación">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <fieldset key={item.id} className="animate-pop space-y-4 rounded-3xl bg-card p-5 shadow-soft">
          {isListening && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void speak(item.audio ?? "", ttsRate)} className="flex items-center gap-2 rounded-2xl bg-brand px-4 py-2.5 font-bold text-white shadow-brand">
                <Volume2 className="size-5" aria-hidden="true" /> Escuchar
              </button>
              <button type="button" onClick={() => setShowTranscript((v) => !v)} aria-pressed={showTranscript} className="flex items-center gap-2 rounded-2xl bg-brand-soft px-4 py-2.5 font-semibold text-brand">
                <Eye className="size-5" aria-hidden="true" /> Subtítulos
              </button>
              {showTranscript && <p className="w-full rounded-2xl bg-bg p-3 italic">«{item.audio}»</p>}
            </div>
          )}
          <legend className="sr-only">Pregunta {index + 1}</legend>
          <p className="text-xl font-bold leading-snug">{item.prompt}</p>
          <div className="space-y-2" role="radiogroup">
            {[...item.options, { label: "No lo sé", value: SKIP }].map((o) => (
              <label
                key={o.value}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3.5 transition-colors ${
                  choice === o.value ? "border-brand bg-brand-soft" : "border-edge"
                } ${o.value === SKIP ? "text-ink-2" : "font-semibold"}`}
              >
                <input type="radio" name={item.id} value={o.value} checked={choice === o.value} onChange={() => setChoice(o.value)} className="size-5 accent-[var(--brand)]" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="button" onClick={next} disabled={choice === null} className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand disabled:opacity-40">
          {index + 1 < items.length ? "Siguiente" : "Ir a la escritura"}
        </button>
      </div>
    );
  }

  if (step === "speaking") {
    return (
      <div className="space-y-5">
        <h1 className="text-[24px] font-extrabold tracking-tight">Parte hablada</h1>
        <p className="text-ink-2">Responde en voz alta con lo que sepas. Aunque sean frases cortas, así medimos cómo hablas de verdad.</p>
        <SpeakingTask
          prompts={SPEAKING_PROMPTS.slice(0, 2)}
          ttsRate={ttsRate}
          doneLabel="Ir a la escritura"
          onDone={(a) => {
            setSpeaking(a);
            setStep("writing");
          }}
        />
      </div>
    );
  }

  if (step === "writing" || step === "sending") {
    const words = writing.trim().split(/\s+/).filter(Boolean).length;
    const sending = step === "sending";
    return (
      <div className="space-y-5">
        <h1 className="text-[24px] font-extrabold tracking-tight">Última parte: escritura</h1>
        <section className="space-y-2 rounded-3xl bg-card p-5 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-2">Mensaje de Sam</p>
          <p className="text-lg font-semibold">«{task.customerMessage}»</p>
          <button type="button" onClick={() => void speak(task.customerMessage, ttsRate)} className="flex items-center gap-1 text-sm font-semibold text-brand">
            <Volume2 className="size-4" aria-hidden="true" /> Escuchar
          </button>
          <p className="text-sm text-ink-2">{task.instructions}</p>
        </section>
        <div>
          <label htmlFor="escritura" className="font-semibold">Tu respuesta en inglés</label>
          <textarea
            id="escritura"
            value={writing}
            onChange={(e) => setWriting(e.target.value)}
            rows={6}
            maxLength={1500}
            disabled={sending}
            className="mt-1 w-full rounded-2xl border border-edge bg-card p-4 shadow-soft"
            placeholder="Hi! I'm sorry to hear that..."
          />
          <div className="mt-1 flex items-center justify-between text-sm text-ink-2">
            <span>{words} palabras</span>
            {voiceOk && (
              <button type="button" onClick={dictate} disabled={sending} aria-pressed={dictating} className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold ${dictating ? "animate-pulse bg-bad text-white" : "bg-brand-soft text-brand"}`}>
                {dictating ? <Square className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}
                {dictating ? "Detener" : "Dictar"}
              </button>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="animate-shake rounded-3xl bg-bad-soft p-4 font-semibold text-bad-ink">
            {error}
          </p>
        )}
        <button type="button" onClick={() => void submit(writing)} disabled={sending || words < 3} className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand disabled:opacity-40">
          {sending ? "Calculando tu nivel…" : "Terminar y ver mi nivel"}
        </button>
        <button type="button" onClick={() => void submit("")} disabled={sending} className="w-full text-sm font-semibold text-ink-2 underline">
          Todavía no puedo escribir en inglés (omitir)
        </button>
      </div>
    );
  }

  // Resultado
  if (!result) return null;
  const info = LEVEL_INFO[result.level];
  return (
    <div className="space-y-5" aria-live="polite">
      <section className="bg-hero animate-pop rounded-3xl p-6 text-center text-white shadow-brand">
        <p className="font-semibold opacity-90">Tu nivel</p>
        <p className="text-6xl font-extrabold" data-testid="nivel-resultado">{result.beginner ? "🌱" : result.level}</p>
        <p className="text-lg font-bold">{result.beginner ? "Principiante (antes de A1)" : info.name}</p>
        <p className="mt-2 opacity-90">
          {result.beginner
            ? "Empiezas desde lo más básico. Activamos el modo fácil: frases cortas, traducción y sugerencias. Cuando subas de nivel en el examen semanal, se apaga solo."
            : info.description}
        </p>
        <p className="mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-bold">Tu meta: {goalFor(result.level)}</p>
      </section>

      <section aria-labelledby="detalle" className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="detalle" className="font-bold">
          Preguntas: {result.total.correct} de {result.total.total} correctas
        </h2>
        <ul className="space-y-2">
          {result.scores.map((s) => (
            <li key={s.level} className="flex items-center gap-3 text-sm">
              <span className="w-8 font-bold">{s.level}</span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-bg">
                <span className={`block h-full rounded-full ${s.correct / s.total >= 0.6 ? "bg-ok" : "bg-warn"}`} style={{ width: `${(s.correct / s.total) * 100}%` }} />
              </span>
              <span className="w-10 text-right text-ink-2">
                {s.correct}/{s.total}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {result.speaking && (
        <section aria-labelledby="hablada-res" className="space-y-2 rounded-3xl bg-card p-5 shadow-soft">
          <h2 id="hablada-res" className="font-bold">Expresión oral: {result.speaking.level === "PRE_A1" ? "antes de A1" : result.speaking.level}</h2>
          <p className="text-ink-2">{result.speaking.summary}</p>
          {result.speaking.improvements.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {result.speaking.improvements.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {result.writing && (
        <section aria-labelledby="escritura-res" className="space-y-2 rounded-3xl bg-card p-5 shadow-soft">
          <h2 id="escritura-res" className="font-bold">Escritura: {result.writing.level}</h2>
          <p className="text-ink-2">{result.writing.summary}</p>
          {result.writing.strengths.length > 0 && (
            <ul className="space-y-1 text-sm">
              {result.writing.strengths.map((t) => (
                <li key={t} className="text-ok-ink">✓ {t}</li>
              ))}
            </ul>
          )}
          {result.writing.improvements.length > 0 && (
            <ul className="space-y-1 text-sm">
              {result.writing.improvements.map((t) => (
                <li key={t} className="text-warn-ink">→ {t}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => {
          void stopSpeaking();
          // Carga completa a propósito: el router del cliente puede reutilizar la redirección
          // a /evaluacion que tenía en caché y dejarte en esta misma pantalla.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/");
        }}
        className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand active:scale-[0.98]"
      >
        Empezar mi plan
      </button>
    </div>
  );
}
