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
        <h1 className="text-[26px] font-extrabold tracking-tight">Resultado del examen</h1>
        <section className={`space-y-2 rounded-3xl p-5 shadow-soft ${r.decision === "up" ? "bg-ok-soft text-ok-ink" : r.decision === "down" ? "bg-bad-soft text-bad-ink" : "bg-card"}`}>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
            <Icon className="size-5" aria-hidden="true" /> {r.decision === "up" ? "¡Subiste de nivel!" : r.decision === "down" ? "Bajaste de nivel" : "Mantienes tu nivel"}
          </p>
          <p className="text-4xl font-extrabold" data-testid="nivel-examen">
            {r.newLevel}
          </p>
          <p>
            Nota global {r.overall}% · preguntas de tu nivel {r.lowerPct}% · del siguiente {r.upperPct}%
          </p>
          <p className="text-sm">{examVerdict(severity, r.decision, r.newLevel, r.weak.map((s) => SKILL_LABELS[s].toLowerCase()))}</p>
        </section>

        <section aria-labelledby="habilidades" className="rounded-3xl bg-card p-5 shadow-soft">
          <h2 id="habilidades" className="font-bold">
            Por habilidad
          </h2>
          <ul className="mt-3 space-y-2">
            {SKILLS.map((s) => (
              <li key={s} className="flex items-center gap-3">
                <span className="w-24 text-sm font-medium">{SKILL_LABELS[s]}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-edge" role="img" aria-label={`${SKILL_LABELS[s]}: ${r.skills[s]}%`}>
                  <div className={`h-full rounded-full ${r.weak.includes(s) ? "bg-bad" : "bg-brand"}`} style={{ width: `${r.skills[s]}%` }} />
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

        <Link href="/plan" className="block rounded-2xl bg-brand px-4 py-3 text-center font-bold text-white shadow-brand">
          Ver mi plan ajustado
        </Link>
      </div>
    );
  }

  if (!startedAt) {
    return (
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[26px] font-extrabold tracking-tight">Examen semanal</h1>
          <CoachVoiceToggle />
        </div>
        <section className="bg-hero space-y-3 rounded-3xl p-5 text-white shadow-brand">
          <ClipboardCheck className="size-10" aria-hidden="true" />
          <p className="text-lg font-bold leading-snug">
            {EXAM_MINUTES} minutos · 5 secciones: gramática, vocabulario, escucha, lectura y escritura.
          </p>
          <p className="text-sm opacity-90">
            La mitad de las preguntas son de tu nivel ({paper.lower}) y la mitad del siguiente ({paper.upper}). Si dominas las del siguiente y escribes bien, subes. Tu plan diario se ajusta a tus puntos débiles.
          </p>
          {last && (
            <p className="rounded-2xl bg-white/15 p-3 text-sm">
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
            className="w-full rounded-2xl bg-white px-4 py-3 font-bold text-brand"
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
        <p role="timer" aria-label="Tiempo restante" className={`flex items-center gap-1 rounded-full px-3 py-1 font-bold tabular-nums ${low ? "bg-bad text-white" : "bg-card shadow-soft"}`}>
          <Clock className="size-4" aria-hidden="true" /> {fmt(remaining)}
        </p>
      </div>
      <nav aria-label="Secciones del examen" className="flex gap-1">
        {SECTIONS.map((s, i) => (
          <button key={s} type="button" onClick={() => setSection(i)} aria-current={i === section ? "step" : undefined} aria-label={s} className={`h-2 flex-1 rounded-full ${i === section ? "bg-brand" : i < section ? "bg-brand/40" : "bg-edge"}`} />
        ))}
      </nav>

      {section === 0 && (
        <div className="space-y-3">
          <p className="text-sm text-ink-2">Elige la opción que completa la frase.</p>
          {paper.grammar.map((g, i) => (
            <fieldset key={g.id} className="space-y-2 rounded-3xl bg-card p-4 shadow-soft">
              <legend className="sr-only">Pregunta {i + 1}</legend>
              <p className="font-semibold" lang="en">
                {i + 1}. {g.prompt}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {g.options.map((o) => (
                  <label key={o.value} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 py-2 ${answers.grammar[g.id] === o.value ? "border-brand bg-brand-soft" : "border-edge"}`}>
                    <input type="radio" name={`g-${g.id}`} checked={answers.grammar[g.id] === o.value} onChange={() => set("grammar", g.id, o.value)} className="size-4" />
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
            <fieldset key={v.id} className="space-y-2 rounded-3xl bg-card p-4 shadow-soft">
              <legend className="font-bold">
                {i + 1}. {v.meaningEs}
              </legend>
              <p className="italic" lang="en">
                {v.cloze}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {v.options.map((o) => (
                  <label key={o.value} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 py-2 ${answers.vocab[v.id] === o.value ? "border-brand bg-brand-soft" : "border-edge"}`}>
                    <input type="radio" name={`v-${v.id}`} checked={answers.vocab[v.id] === o.value} onChange={() => set("vocab", v.id, o.value)} className="size-4" />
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
              <div key={l.id} className="space-y-2 rounded-3xl bg-card p-4 shadow-soft">
                <button
                  type="button"
                  disabled={n >= MAX_PLAYS}
                  onClick={() => {
                    setPlays((p) => ({ ...p, [l.id]: n + 1 }));
                    void speak(l.text, ttsRate);
                  }}
                  className="flex items-center gap-2 rounded-2xl bg-brand px-4 py-2.5 font-bold text-white disabled:opacity-40"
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
                  className="w-full rounded-2xl border-2 border-edge bg-card px-4 py-2.5"
                />
              </div>
            );
          })}
          <p className="text-xs text-ink-2">Accesibilidad: si no puedes escuchar audio, esta sección se puede dejar en blanco y no bloquea el examen.</p>
        </div>
      )}

      {section === 3 && (
        <div className="space-y-3">
          <article className="space-y-2 rounded-3xl bg-card p-4 shadow-soft" lang="en">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-2" lang="es">
              {paper.reading.kind} · {paper.reading.level}
            </p>
            <h2 className="text-lg font-extrabold">{paper.reading.title}</h2>
            {paper.reading.paragraphs.map((p, i) => (
              <p key={i} className="leading-relaxed">
                {p}
              </p>
            ))}
          </article>
          {paper.reading.questions.map((q, qi) => (
            <fieldset key={qi} className="space-y-2 rounded-3xl bg-card p-4 shadow-soft">
              <legend className="sr-only">Pregunta {qi + 1}</legend>
              <p className="font-semibold" lang="en">
                {qi + 1}. {q.q}
              </p>
              {q.options.map((o) => (
                <label key={o.value} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 py-2 ${answers.reading[String(qi)] === o.value ? "border-brand bg-brand-soft" : "border-edge"}`}>
                  <input type="radio" name={`r-${qi}`} checked={answers.reading[String(qi)] === o.value} onChange={() => set("reading", String(qi), o.value)} className="size-4" />
                  <span lang="en">{o.label}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      )}

      {section === 4 && (
        <div className="space-y-3">
          <article className="space-y-2 rounded-3xl bg-card p-4 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-2">
              {paper.writing.kind} · de {paper.writing.from}
            </p>
            <p className="text-lg" lang="en">
              {paper.writing.message}
            </p>
            <p className="rounded-2xl bg-brand-soft p-3 text-sm">{paper.writing.instruction}</p>
          </article>
          <label htmlFor="examen-escritura" className="text-sm font-bold">
            Tu respuesta (mínimo {paper.writing.minWords} palabras)
          </label>
          <textarea id="examen-escritura" value={writing} onChange={(e) => setWriting(e.target.value)} rows={8} lang="en" className="w-full rounded-2xl border-2 border-edge bg-card px-4 py-3 leading-relaxed" />
          <p className="text-sm text-ink-2">{wordCount(writing)} palabras</p>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-bad-soft p-3 font-semibold text-bad-ink">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        {section > 0 && (
          <button type="button" onClick={() => setSection(section - 1)} className="flex-1 rounded-2xl bg-card px-4 py-3 font-bold shadow-soft">
            Anterior
          </button>
        )}
        {section < SECTIONS.length - 1 ? (
          <button type="button" onClick={() => setSection(section + 1)} className="flex-1 rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
            Siguiente sección
          </button>
        ) : (
          <button type="button" disabled={loading} onClick={() => void submit()} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand disabled:opacity-50">
            {loading && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
            {loading ? "Corrigiendo…" : "Entregar examen"}
          </button>
        )}
      </div>
    </div>
  );
}
