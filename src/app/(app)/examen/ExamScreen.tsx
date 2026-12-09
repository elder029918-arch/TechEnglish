"use client";

import { clearProgress, useResume } from "@/lib/hooks/useResume";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ClipboardCheck, Clock, Headphones, Loader2, Minus } from "lucide-react";
import { CoachVoiceToggle, useCoachVoice } from "@/components/coach/CoachVoiceToggle";
import { TextFeedbackCard, type TextResult } from "@/components/coach/TextFeedbackCard";
import { examVerdict, type Severity } from "@/lib/coach/persona";
import { wordCount } from "@/lib/coach/textFeedback";
import { EXAM_MINUTES, type ExamPaper } from "@/lib/exam/build";
import { SKILL_LABELS, SKILLS, type ExamResult } from "@/lib/exam/scoring";
import { speak, speakSequence, stopSpeaking } from "@/lib/speech";

interface Props {
  paper: ExamPaper;
  seed: string;
  last: { date: string; level: string; overall: number; nextDue: string; due: boolean } | null;
  severity: Severity;
  ttsRate: number;
}

const SECTIONS = ["Gramática", "Vocabulario", "Escucha", "Lectura", "Escritura"] as const;
const MAX_PLAYS = 3;

type Answers = { grammar: Record<string, string>; vocab: Record<string, string>; listening: Record<string, string>; reading: Record<string, string> };

function fmt(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function ExamScreen({ paper, seed, last, severity, ttsRate }: Props) {
  const [coachVoice] = useCoachVoice();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [section, setSection] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ grammar: {}, vocab: {}, listening: {}, reading: {} });
  const [plays, setPlays] = useState<Record<string, number>>({});
  const [writing, setWriting] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ result: ExamResult; previousLevel: string; writingFeedback: TextResult | null } | null>(null);
  const submitted = useRef(false);
  const saveKey = `examen:${seed}`;
  // Si la app se recarga a mitad del examen, se sigue donde ibas (el reloj no se reinicia).
  useResume(saveKey, startedAt && !result ? { startedAt, section, answers, plays, writing } : null, (s) => {
    setStartedAt(s.startedAt);
    setNow(Date.now());
    setSection(s.section);
    setAnswers(s.answers);
    setPlays(s.plays);
    setWriting(s.writing);
  });

  const remaining = startedAt ? startedAt + EXAM_MINUTES * 60_000 - now : EXAM_MINUTES * 60_000;

  const submit = useCallback(async () => {
    if (submitted.current || !startedAt) return;
    submitted.current = true;
    setLoading(true);
    setError(null);
    void stopSpeaking();
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed, startedAt, answers, writing }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo entregar el examen.");
      setResult(data);
      clearProgress(saveKey);
      const r = data.result as ExamResult;
      if (coachVoice) void speakSequence([{ text: examVerdict(severity, r.decision, r.newLevel, r.weak.map((s) => SKILL_LABELS[s].toLowerCase())), lang: "es" }]);
    } catch (e) {
      submitted.current = false;
      setError(e instanceof Error ? e.message : "No se pudo entregar el examen.");
    } finally {
      setLoading(false);
    }
  }, [answers, coachVoice, saveKey, seed, severity, startedAt, writing]);

  // Cronómetro: al llegar a cero se entrega solo.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);
  useEffect(() => {
    if (!startedAt || result) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= startedAt + EXAM_MINUTES * 60_000) void submitRef.current();
    }, 1000);
    return () => clearInterval(t);
  }, [startedAt, result]);
  useEffect(() => () => void stopSpeaking(), []);

  const set = (k: keyof Answers, id: string, v: string) => setAnswers((a) => ({ ...a, [k]: { ...a[k], [id]: v } }));

  if (result) {
    const r = result.result;
    const Icon = r.decision === "up" ? ArrowUp : r.decision === "down" ? ArrowDown : Minus;
    return (
      <div className="space-y-5">
        <h1 className="display-title text-[36px]">Resultado del examen</h1>
        <section className={`space-y-2 p-5 ${r.decision === "up" ? "note-ok" : r.decision === "down" ? "note-bad" : "sheet"}`}>
          <p className="flex items-center gap-2 text-sm font-bold">
            <Icon className="size-5" aria-hidden="true" /> {r.decision === "up" ? "¡Subiste de nivel!" : r.decision === "down" ? "Bajaste de nivel" : "Mantienes tu nivel"}
          </p>
          <p className="font-display text-[72px] leading-none font-black" data-testid="nivel-examen">
            {r.newLevel}
          </p>
          <p>
            Nota global {r.overall}% · preguntas de tu nivel {r.lowerPct}% · del siguiente {r.upperPct}%
          </p>
          <p className="text-sm">{examVerdict(severity, r.decision, r.newLevel, r.weak.map((s) => SKILL_LABELS[s].toLowerCase()))}</p>
        </section>

        <section aria-labelledby="habilidades" className="sheet p-5">
          <h2 id="habilidades" className="display-title text-[26px]">
            Por habilidad
          </h2>
          <ul className="mt-3 space-y-2">
            {SKILLS.map((s) => (
              <li key={s} className="flex items-center gap-3">
                <span className="w-24 text-sm font-medium">{SKILL_LABELS[s]}</span>
                <div className="bar-track h-3 flex-1" role="img" aria-label={`${SKILL_LABELS[s]}: ${r.skills[s]}%`}>
                  <div className={`bar-fill ${r.weak.includes(s) ? "bar-bad" : ""}`} style={{ width: `${r.skills[s]}%` }} />
                </div>
                <span className="w-12 text-right text-sm font-semibold">{r.skills[s]}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-ink-2">
            Tu plan diario ya dará más tiempo a <strong>{r.weak.map((s) => SKILL_LABELS[s].toLowerCase()).join(" y ")}</strong>.
          </p>
        </section>

        {result.writingFeedback && <TextFeedbackCard text={writing} feedback={result.writingFeedback} severity={severity} showModel />}

        <Link href="/plan" className="btn-primary w-full">
          Ver mi plan ajustado
        </Link>
      </div>
    );
  }

  if (!startedAt) {
    return (
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="display-title text-[36px]">Examen semanal</h1>
          <CoachVoiceToggle />
        </div>
        <section className="sheet space-y-3 p-5">
          <ClipboardCheck className="size-10 text-pitch" aria-hidden="true" />
          <p className="text-lg font-bold leading-snug">
            {EXAM_MINUTES} minutos · 5 secciones: gramática, vocabulario, escucha, lectura y escritura.
          </p>
          <p className="text-sm text-ink-2">
            La mitad de las preguntas son de tu nivel ({paper.lower}) y la mitad del siguiente ({paper.upper}). Si dominas las del siguiente y escribes bien, subes. Tu plan diario se ajusta a tus puntos débiles.
          </p>
          {last && (
            <p className="note-ink p-3 text-sm">
              Último examen: {new Date(last.date).toLocaleDateString("es")} · {last.level} · {last.overall}%.{" "}
              {last.due ? "Ya te toca el siguiente." : `El siguiente te toca el ${new Date(last.nextDue).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })} (puedes adelantarlo).`}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              const t = Date.now();
              setStartedAt(t);
              setNow(t);
            }}
            className="btn-primary w-full"
          >
            Empezar examen
          </button>
        </section>
      </div>
    );
  }

  const low = remaining < 5 * 60_000;

  return (
    <div className="space-y-5">
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 bg-bg/90 px-4 py-2 backdrop-blur">
        <p className="font-bold">
          {section + 1}/5 · {SECTIONS[section]}
        </p>
        <p role="timer" aria-label="Tiempo restante" className={`font-display flex items-center gap-1 rounded-[4px_10px_5px_9px] border-2 border-line px-3 py-0.5 text-2xl leading-tight font-black tabular-nums ${low ? "bg-[#d7262c] text-white" : "bg-card"}`}>
          <Clock className="size-4" aria-hidden="true" /> {fmt(remaining)}
        </p>
      </div>
      <nav aria-label="Secciones del examen" className="flex gap-1">
        {SECTIONS.map((s, i) => (
          <button key={s} type="button" onClick={() => setSection(i)} aria-current={i === section ? "step" : undefined} aria-label={s} className="grid h-11 flex-1 items-center"><span className={`block h-3 rounded-[2px] border-2 border-line ${i === section ? "bg-ink" : i < section ? "bg-pitch" : "bg-card"}`} /></button>
        ))}
      </nav>

      {section === 0 && (
        <div className="space-y-3">
          <p className="text-sm text-ink-2">Elige la opción que completa la frase.</p>
          {paper.grammar.map((g, i) => (
            <fieldset key={g.id} className="sheet space-y-2 p-4">
              <legend className="sr-only">Pregunta {i + 1}</legend>
              <p className="font-semibold" lang="en">
                {i + 1}. {g.prompt}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {g.options.map((o) => (
                  <label key={o.value} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-hand-sm border-2 px-3 py-2 ${answers.grammar[g.id] === o.value ? "border-line bg-warn-soft" : "border-dashed border-rule"}`}>
                    <input type="radio" name={`g-${g.id}`} checked={answers.grammar[g.id] === o.value} onChange={() => set("grammar", g.id, o.value)} className="size-5 accent-[#14213d]" />
                    <span lang="en">{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )}

      {section === 1 && (
        <div className="space-y-3">
          <p className="text-sm text-ink-2">¿Qué palabra en inglés significa esto y completa la frase?</p>
          {paper.vocab.map((v, i) => (
            <fieldset key={v.id} className="sheet space-y-2 p-4">
              <legend className="font-bold">
                {i + 1}. {v.meaningEs}
              </legend>
              <p className="italic" lang="en">
                {v.cloze}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {v.options.map((o) => (
                  <label key={o.value} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-hand-sm border-2 px-3 py-2 ${answers.vocab[v.id] === o.value ? "border-line bg-warn-soft" : "border-dashed border-rule"}`}>
                    <input type="radio" name={`v-${v.id}`} checked={answers.vocab[v.id] === o.value} onChange={() => set("vocab", v.id, o.value)} className="size-5 accent-[#14213d]" />
                    <span lang="en">{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )}

      {section === 2 && (
        <div className="space-y-3">
          <p className="text-sm text-ink-2">Escucha y escribe la frase. Puedes oír cada una hasta {MAX_PLAYS} veces.</p>
          {paper.listening.map((l, i) => {
            const n = plays[l.id] ?? 0;
            return (
              <div key={l.id} className="sheet space-y-2 p-4">
                <button
                  type="button"
                  disabled={n >= MAX_PLAYS}
                  onClick={() => {
                    setPlays((p) => ({ ...p, [l.id]: n + 1 }));
                    void speak(l.text, ttsRate);
                  }}
                  className="btn-primary"
                >
                  <Headphones className="size-5" aria-hidden="true" /> Frase {i + 1} · escuchar ({MAX_PLAYS - n})
                </button>
                <label htmlFor={`dict-${l.id}`} className="sr-only">
                  Dictado {i + 1}
                </label>
                <input
                  id={`dict-${l.id}`}
                  value={answers.listening[l.id] ?? ""}
                  onChange={(e) => set("listening", l.id, e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  lang="en"
                  className="field"
                />
              </div>
            );
          })}
          <p className="text-xs text-ink-2">Accesibilidad: si no puedes escuchar audio, esta sección se puede dejar en blanco y no bloquea el examen.</p>
        </div>
      )}

      {section === 3 && (
        <div className="space-y-3">
          <article className="sheet space-y-2 p-4" lang="en">
            <p className="text-sm font-bold text-ink-2" lang="es">
              {paper.reading.kind} · {paper.reading.level}
            </p>
            <h2 className="display-title text-[26px]">{paper.reading.title}</h2>
            {paper.reading.paragraphs.map((p, i) => (
              <p key={i} className="leading-relaxed">
                {p}
              </p>
            ))}
          </article>
          {paper.reading.questions.map((q, qi) => (
            <fieldset key={qi} className="sheet space-y-2 p-4">
              <legend className="sr-only">Pregunta {qi + 1}</legend>
              <p className="font-semibold" lang="en">
                {qi + 1}. {q.q}
              </p>
              {q.options.map((o) => (
                <label key={o.value} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-hand-sm border-2 px-3 py-2 ${answers.reading[String(qi)] === o.value ? "border-line bg-warn-soft" : "border-dashed border-rule"}`}>
                  <input type="radio" name={`r-${qi}`} checked={answers.reading[String(qi)] === o.value} onChange={() => set("reading", String(qi), o.value)} className="size-5 accent-[#14213d]" />
                  <span lang="en">{o.label}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      )}

      {section === 4 && (
        <div className="space-y-3">
          <article className="sheet space-y-2 p-4">
            <p className="text-sm font-bold text-ink-2">
              {paper.writing.kind} · de {paper.writing.from}
            </p>
            <p className="text-lg" lang="en">
              {paper.writing.message}
            </p>
            <p className="note-ink p-3 text-sm">{paper.writing.instruction}</p>
          </article>
          <label htmlFor="examen-escritura" className="text-sm font-bold">
            Tu respuesta (mínimo {paper.writing.minWords} palabras)
          </label>
          <textarea id="examen-escritura" value={writing} onChange={(e) => setWriting(e.target.value)} rows={8} lang="en" className="field leading-relaxed" />
          <p className="text-sm text-ink-2">{wordCount(writing)} palabras</p>
        </div>
      )}

      {error && (
        <p role="alert" className="note-bad p-3 font-semibold">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        {section > 0 && (
          <button type="button" onClick={() => setSection(section - 1)} className="btn-secondary flex-1">
            Anterior
          </button>
        )}
        {section < SECTIONS.length - 1 ? (
          <button type="button" onClick={() => setSection(section + 1)} className="btn-primary flex-1">
            Siguiente sección
          </button>
        ) : (
          <button type="button" disabled={loading} onClick={() => void submit()} className="btn-primary flex-1">
            {loading && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
            {loading ? "Corrigiendo…" : "Entregar examen"}
          </button>
        )}
      </div>
    </div>
  );
}
