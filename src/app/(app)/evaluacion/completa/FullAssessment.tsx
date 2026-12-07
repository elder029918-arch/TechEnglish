"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Gauge, Headphones, Loader2, Mic, PenLine, Volume2 } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { SpeakingTask } from "@/components/assessment/SpeakingTask";
import { SPEAKING_PROMPTS, RATED_LABEL, ratedIndex, type RatedLevel, type SpeakingAnswer, type SpeakingEval } from "@/lib/assessment/speaking";
import type { FullPublicItem } from "@/lib/assessment/fullEngine";
import type { FullWritingEval } from "@/lib/assessment/writing";
import { clearProgress, useResume } from "@/lib/hooks/useResume";
import type { Level } from "@/lib/levels";
import { speak, stopSpeaking } from "@/lib/speech";

type Step = "intro" | "questions" | "speaking" | "writing" | "sending" | "result";
const SKIP = -1;
const SAVE_KEY = "evaluacion-completa";

interface WritingTask {
  id: string;
  prompt: string;
  es: string;
  minWords: number;
}

type SkillKey = "grammar" | "vocab" | "reading" | "listening" | "speaking" | "writing";
const SKILL_NAMES: Record<SkillKey, string> = {
  grammar: "Gramática",
  vocab: "Vocabulario",
  reading: "Lectura",
  listening: "Escucha",
  speaking: "Expresión oral",
  writing: "Expresión escrita",
};

interface Result {
  overall: RatedLevel;
  receptive: RatedLevel;
  skills: Record<SkillKey, RatedLevel>;
  answered: number;
  correct: number;
  speaking: SpeakingEval | null;
  writing: FullWritingEval | null;
  examId: string;
  currentLevel: Level;
}

const DESCRIPTION: Record<RatedLevel, string> = {
  PRE_A1: "Todavía estás construyendo la base: palabras sueltas y frases memorizadas. Es el mejor momento para empezar con el modo fácil.",
  A1: "Entiendes y usas frases muy básicas sobre ti y tu entorno, si te hablan despacio.",
  A2: "Te comunicas en situaciones sencillas y conocidas (compras, rutina, direcciones) con frases cortas.",
  B1: "Te defiendes en la mayoría de situaciones cotidianas y puedes explicar opiniones y planes, aunque con errores.",
  B2: "Conversas con fluidez sobre muchos temas, entiendes ideas complejas y cometes pocos errores.",
  C1: "Te expresas con precisión y naturalidad; entiendes textos y conversaciones exigentes.",
};

/** Ancho de la barra de un nivel (antes de A1 = 6 %, C1 = 100 %). */
const pct = (l: RatedLevel) => Math.round(((ratedIndex(l) + 1) / 6) * 94 + 6);

export function FullAssessment({ ttsRate, currentLevel }: { ttsRate: number; currentLevel: Level }) {
  const [step, setStep] = useState<Step>("intro");
  const [seed, setSeed] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [queue, setQueue] = useState<FullPublicItem[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState<SpeakingAnswer[]>([]);
  const [writingTask, setWritingTask] = useState<WritingTask | null>(null);
  const [writing, setWriting] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [applied, setApplied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const item = queue[0];
  const answered = Object.keys(answers).length;

  useEffect(() => () => void stopSpeaking(), []);

  // Si la app se recarga a mitad, se sigue donde ibas.
  const inProgress = step === "questions" || step === "speaking" || step === "writing";
  useResume(SAVE_KEY, inProgress ? { step, seed, startedAt, answers, speaking, writingTask, writing } : null, (s) => {
    setSeed(s.seed);
    setStartedAt(s.startedAt);
    setAnswers(s.answers);
    setSpeaking(s.speaking);
    setWritingTask(s.writingTask);
    setWriting(s.writing);
    setStep(s.step);
    if (s.step === "questions") void fetchNext(s.seed, s.answers);
  });

  async function fetchNext(sd: string, ans: Record<string, number>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/evaluacion-completa/siguiente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed: sd, answers: ans }),
      });
      const data = (await res.json().catch(() => ({}))) as { done?: boolean; items?: FullPublicItem[]; writingTask?: WritingTask; error?: string };
      if (!res.ok) throw new Error(data.error ?? "No se pudo cargar la siguiente pregunta.");
      if (data.done) {
        setWritingTask(data.writingTask ?? null);
        setQueue([]);
        setStep("speaking");
      } else {
        setQueue(data.items ?? []);
        const first = data.items?.[0];
        if (first?.audio) void speak(first.audio, ttsRate);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sin conexión. Inténtalo otra vez.");
    } finally {
      setLoading(false);
    }
  }

  function start() {
    const sd = Math.random().toString(36).slice(2, 12);
    setSeed(sd);
    setStartedAt(Date.now());
    setAnswers({});
    setSpeaking([]);
    setWriting("");
    setWritingTask(null);
    setStep("questions");
    void fetchNext(sd, {});
  }

  function next() {
    if (!item || choice === null) return;
    void stopSpeaking();
    const updated = { ...answers, [item.id]: choice };
    setAnswers(updated);
    setChoice(null);
    const rest = queue.slice(1);
    setQueue(rest);
    if (rest.length) {
      if (rest[0].audio) void speak(rest[0].audio, ttsRate);
    } else {
      void fetchNext(seed, updated);
    }
  }

  async function finish() {
    setStep("sending");
    setError(null);
    try {
      const res = await fetch("/api/evaluacion-completa/terminar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed, answers, speaking, writing, startedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as Result & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "No se pudo calcular tu nivel.");
      setResult(data);
      clearProgress(SAVE_KEY);
      setStep("result");
      void speak(`Tu nivel general es ${data.overall === "PRE_A1" ? "principiante, antes de A uno" : data.overall}.`, 1, "es");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sin conexión. Inténtalo otra vez.");
      setStep("writing");
    }
  }

  async function apply() {
    if (!result) return;
    setError(null);
    try {
      const res = await fetch("/api/evaluacion-completa/aplicar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId: result.examId }),
      });
      const data = (await res.json().catch(() => ({}))) as { level?: string; easyMode?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error ?? "No se pudo cambiar tu nivel.");
      setApplied(data.easyMode ? `Listo: tu plan ahora es nivel ${data.level} con el modo fácil activado.` : `Listo: tu plan ahora es nivel ${data.level}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar tu nivel.");
    }
  }

  const header = <BackHeader href="/perfil" label="Volver al perfil" title="Evaluación completa" />;
  const errorBox = error && (
    <p role="alert" className="rounded-2xl bg-bad-soft p-3 font-semibold text-bad-ink">
      {error}
    </p>
  );

  if (step === "intro") {
    return (
      <div className="space-y-5">
        {header}
        <section className="bg-hero space-y-2 rounded-3xl p-6 text-white shadow-brand">
          <Gauge className="size-10" aria-hidden="true" />
          <h1 className="text-[24px] font-extrabold leading-tight">¿Cuál es tu nivel real de inglés?</h1>
          <p className="opacity-90">
            Una evaluación más larga y rigurosa que la inicial, de inglés general. Es adaptativa (como las de Cambridge o EF SET): las preguntas se
            vuelven más difíciles o más fáciles según tus respuestas, hasta encontrar tu nivel.
          </p>
        </section>
        <ol className="space-y-3">
          {[
            { icon: <BookOpen className="size-5" aria-hidden="true" />, t: "Gramática, vocabulario y lectura", d: "Preguntas que se adaptan a ti (entre 12 y 30)." },
            { icon: <Headphones className="size-5" aria-hidden="true" />, t: "Escucha", d: "Audios de situaciones reales (puedes repetirlos)." },
            { icon: <Mic className="size-5" aria-hidden="true" />, t: "Expresión oral", d: "3 preguntas que respondes hablando." },
            { icon: <PenLine className="size-5" aria-hidden="true" />, t: "Expresión escrita", d: "Un texto corto según tu nivel." },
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
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-2">
          <li>Unos 20–25 minutos, en un lugar tranquilo y con el micrófono disponible.</li>
          <li>Sin traductor ni ayuda: si no sabes, elige «No lo sé». Adivinar solo te da un nivel falso.</li>
          <li>No cambia el nivel de tu plan (ahora {currentLevel}): al final decides si quieres usar el resultado.</li>
        </ul>
        <button type="button" onClick={start} className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand active:scale-[0.98]">
          Empezar evaluación completa
        </button>
      </div>
    );
  }

  if (step === "questions") {
    return (
      <div className="space-y-4">
        {header}
        <p className="text-sm font-semibold text-ink-2">Pregunta {answered + 1} · parte 1 de 3 (comprensión)</p>
        {errorBox}
        {loading || !item ? (
          <p role="status" className="flex items-center justify-center gap-2 rounded-3xl bg-card p-6 text-ink-2 shadow-soft">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" /> {error ? "" : "Preparando la siguiente pregunta…"}
          </p>
        ) : (
          <fieldset key={item.id} className="animate-pop space-y-4 rounded-3xl bg-card p-5 shadow-soft">
            <legend className="sr-only">{item.prompt}</legend>
            {item.passage && (
              <p className="rounded-2xl bg-bg p-4 leading-relaxed" lang="en" data-testid="texto-lectura">
                {item.passage}
              </p>
            )}
            {item.audio && (
              <button type="button" onClick={() => void speak(item.audio!, ttsRate)} className="flex items-center gap-2 rounded-2xl bg-brand-soft px-4 py-3 font-bold text-brand">
                <Volume2 className="size-5" aria-hidden="true" /> Escuchar el audio
              </button>
            )}
            <p className="text-xl font-bold leading-snug" lang="en" data-testid="pregunta-completa">
              {item.prompt}
            </p>
            <div className="space-y-2">
              {[...item.options, { label: "No lo sé", value: SKIP }].map((o) => (
                <label
                  key={o.value}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-edge p-3 has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                >
                  <input type="radio" name={item.id} checked={choice === o.value} onChange={() => setChoice(o.value)} className="size-5 accent-[#4f46e5]" />
                  <span lang={o.value === SKIP ? "es" : "en"} className={o.value === SKIP ? "italic text-ink-2" : "font-semibold"}>
                    {o.label}
                  </span>
                </label>
              ))}
            </div>
            <button type="button" onClick={next} disabled={choice === null} className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand disabled:opacity-40">
              Siguiente
            </button>
          </fieldset>
        )}
        {error && !loading && (
          <button type="button" onClick={() => void fetchNext(seed, answers)} className="w-full rounded-2xl bg-brand-soft px-4 py-3 font-bold text-brand">
            Reintentar
          </button>
        )}
      </div>
    );
  }

  if (step === "speaking") {
    return (
      <div className="space-y-4">
        {header}
        <p className="text-sm font-semibold text-ink-2">Parte 2 de 3 · expresión oral</p>
        <SpeakingTask
          prompts={SPEAKING_PROMPTS}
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
    const sending = step === "sending";
    const words = writing.trim().split(/\s+/).filter(Boolean).length;
    return (
      <div className="space-y-4">
        {header}
        <p className="text-sm font-semibold text-ink-2">Parte 3 de 3 · expresión escrita</p>
        {writingTask && (
          <section className="space-y-2 rounded-3xl bg-card p-5 shadow-soft">
            <p className="text-lg font-semibold" lang="en">
              {writingTask.prompt}
            </p>
            <p className="text-sm text-ink-2">{writingTask.es}</p>
          </section>
        )}
        <div>
          <label htmlFor="escritura-completa" className="font-semibold">
            Tu texto en inglés
          </label>
          <textarea
            id="escritura-completa"
            value={writing}
            onChange={(e) => setWriting(e.target.value)}
            rows={8}
            maxLength={3000}
            disabled={sending}
            autoComplete="off"
            className="mt-1 w-full rounded-2xl border border-edge bg-card p-4 shadow-soft"
          />
          <p className="mt-1 text-sm text-ink-2">
            {words} palabras{writingTask ? ` · se piden al menos ${writingTask.minWords}` : ""}
          </p>
        </div>
        {errorBox}
        <button type="button" onClick={() => void finish()} disabled={sending || words < 2} className="w-full rounded-2xl bg-brand px-4 py-3.5 text-lg font-bold text-white shadow-brand disabled:opacity-40">
          {sending ? "Calculando tu nivel…" : "Terminar y ver mi nivel"}
        </button>
        <button type="button" onClick={() => void finish()} disabled={sending} className="w-full text-sm font-semibold text-ink-2 underline">
          Todavía no puedo escribir en inglés (omitir)
        </button>
      </div>
    );
  }

  if (!result) return null;
  const differs = result.overall === "PRE_A1" ? result.currentLevel !== "A1" : result.overall !== result.currentLevel;
  return (
    <div className="space-y-5" aria-live="polite">
      {header}
      <section className="bg-hero animate-pop rounded-3xl p-6 text-center text-white shadow-brand">
        <p className="font-semibold opacity-90">Tu nivel general</p>
        <p className="text-5xl font-extrabold" data-testid="nivel-completo">
          {result.overall === "PRE_A1" ? "🌱" : result.overall}
        </p>
        <p className="text-lg font-bold">{RATED_LABEL[result.overall]}</p>
        <p className="mt-2 opacity-90">{DESCRIPTION[result.overall]}</p>
      </section>

      <section aria-labelledby="por-habilidad" className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
        <h2 id="por-habilidad" className="font-bold">
          Por habilidad
        </h2>
        <ul className="space-y-2">
          {(Object.keys(SKILL_NAMES) as SkillKey[]).map((k) => (
            <li key={k} className="flex items-center gap-3 text-sm">
              <span className="w-32 font-medium">{SKILL_NAMES[k]}</span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-bg">
                <span className="block h-full rounded-full bg-brand" style={{ width: `${pct(result.skills[k])}%` }} />
              </span>
              <span className="w-16 text-right font-bold">{result.skills[k] === "PRE_A1" ? "< A1" : result.skills[k]}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink-2">
          Comprensión: {result.correct} de {result.answered} preguntas bien · nivel {result.receptive === "PRE_A1" ? "antes de A1" : result.receptive}. La comprensión
          pesa el doble que hablar y escribir.
        </p>
      </section>

      {[
        { t: "Expresión oral", e: result.speaking },
        { t: "Expresión escrita", e: result.writing },
      ].map(
        ({ t, e }) =>
          e && (
            <section key={t} className="space-y-2 rounded-3xl bg-card p-5 shadow-soft">
              <h2 className="font-bold">
                {t}: {e.level === "PRE_A1" ? "antes de A1" : e.level}
              </h2>
              <p className="text-ink-2">{e.summary}</p>
              {e.improvements.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {e.improvements.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              )}
            </section>
          ),
      )}

      <section className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
        <p className="text-sm">
          Nivel de tu plan ahora: <strong>{result.currentLevel}</strong>.
        </p>
        {applied ? (
          <p role="status" className="rounded-2xl bg-ok-soft p-3 font-semibold text-ok-ink">
            {applied}
          </p>
        ) : differs ? (
          <button type="button" onClick={() => void apply()} className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
            Usar este nivel en mi plan
          </button>
        ) : (
          <p className="text-sm text-ink-2">Coincide con el nivel de tu plan.</p>
        )}
        {errorBox}
      </section>

      <section className="space-y-2 rounded-3xl bg-card p-5 text-sm shadow-soft">
        <h2 className="font-bold">¿Quieres comparar con otra prueba gratuita?</h2>
        <p className="text-ink-2">Ninguna prueba es perfecta. Si haces una de estas y te da un nivel parecido, puedes confiar en el resultado.</p>
        <a href="https://www.cambridgeenglish.org/es/test-your-english/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-brand">
          <ExternalLink className="size-4" aria-hidden="true" /> Cambridge English · Test your English
        </a>
        <a href="https://www.efset.org/es/quick-check/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-brand">
          <ExternalLink className="size-4" aria-hidden="true" /> EF SET · Quick check
        </a>
      </section>

      <Link href="/" className="block rounded-2xl bg-brand-soft px-4 py-3 text-center font-bold text-brand">
        Volver al inicio
      </Link>
    </div>
  );
}
