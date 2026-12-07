"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Captions, CheckCircle2, Headphones, Megaphone, MegaphoneOff, Mic, PartyPopper, RotateCcw, Square, XCircle } from "lucide-react";
import { GenerateButton } from "@/components/GenerateButton";
import { listeningScold, praise, shouldRevealAnswer, type Severity } from "@/lib/coach/persona";
import { useStoredFlag, useStoredValue } from "@/lib/hooks/useStoredFlag";
import { useStudyTimer } from "@/lib/hooks/useStudyTimer";
import { plainText, segments } from "@/lib/listening/bank";
import { checkBlanks, checkDictation } from "@/lib/listening/check";
import type { ListeningMode } from "@/lib/listening/session";
import { canRecognize, listen, speak, speakSequence, SpeechError, stopSpeaking, type Listening, type SpeechPart } from "@/lib/speech";
import type { DiffToken } from "@/lib/text/diff";

export interface ListeningItem {
  id: string;
  level: string;
  marked: string;
  es: string;
}

interface Props {
  items: ListeningItem[];
  mastered: number;
  severity: Severity;
  maxAttempts: number;
  defaultRate: number;
}

const SPEEDS = [0.7, 1, 1.2] as const;
const noopSubscribe = () => () => {};

type Status = "asking" | "wrong" | "done";
interface Result {
  firstTry: boolean;
  captions: boolean;
}

function nearestSpeed(rate: number): string {
  return String(SPEEDS.reduce((a, b) => (Math.abs(b - rate) < Math.abs(a - rate) ? b : a)));
}

export function ListeningSession({ items, mastered, severity, maxAttempts, defaultRate }: Props) {
  useStudyTimer("LISTENING");
  const router = useRouter();
  const [modeRaw, setMode] = useStoredValue("listen-mode", "dictado");
  const mode: ListeningMode = modeRaw === "completar" ? "completar" : "dictado";
  const [speedRaw, setSpeed] = useStoredValue("listen-speed", nearestSpeed(defaultRate));
  const speed = Number(speedRaw) || 1;
  const [coachVoice, setCoachVoice] = useStoredFlag("coach-voice", true);
  const voiceOk = useSyncExternalStore(noopSubscribe, canRecognize, () => false);

  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<Status>("asking");
  const [answer, setAnswer] = useState("");
  const [blanks, setBlanks] = useState<string[]>([]);
  const [blankOk, setBlankOk] = useState<boolean[] | null>(null);
  const [diff, setDiff] = useState<DiffToken[] | null>(null);
  const [typos, setTypos] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [captions, setCaptions] = useState(false);
  const [usedCaptions, setUsedCaptions] = useState(false);
  const [replays, setReplays] = useState(0);
  const [heard, setHeard] = useState(false);
  const [scold, setScold] = useState<string | null>(null);
  const [coachMsg, setCoachMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const firstBlankRef = useRef<HTMLInputElement>(null);
  const rec = useRef<Listening | null>(null);

  const item = items[index];
  const text = item ? plainText(item.marked) : "";
  const segs = item ? segments(item.marked) : [];
  const expectedBlanks = segs.filter((g) => g.blank).map((g) => g.text);
  const revealed = shouldRevealAnswer(attempts, maxAttempts);

  useEffect(() => () => void stopSpeaking(), []);

  function play(countReplay = true) {
    if (!item) return;
    if (heard && countReplay) setReplays((r) => r + 1);
    setHeard(true);
    void speak(text, speed, "en");
  }

  function resetItem() {
    setStatus("asking");
    setAnswer("");
    setBlanks([]);
    setBlankOk(null);
    setDiff(null);
    setTypos([]);
    setAttempts(0);
    setCaptions(false);
    setUsedCaptions(false);
    setReplays(0);
    setScold(null);
    setCoachMsg(null);
    setError(null);
  }

  function save(payload: { answer: string | string[]; attemptNo: number }) {
    void fetch("/api/listening/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sentenceId: item.id, mode, captions: usedCaptions, replays, ...payload }),
    })
      .then((r) => {
        if (!r.ok) setError("No se pudo guardar tu intento. Revisa tu conexión.");
      })
      .catch(() => setError("No se pudo guardar tu intento. Revisa tu conexión."));
  }

  function check(dictated?: string) {
    if (!item) return;
    const n = attempts + 1;
    let correct: boolean;
    let wrongCount: number;
    if (mode === "dictado") {
      const said = dictated ?? answer;
      if (!said.trim()) return;
      const r = checkDictation(said, text);
      correct = r.correct;
      wrongCount = r.diff.filter((t) => t.type === "add").length || r.diff.filter((t) => t.type === "del").length;
      setDiff(r.diff);
      setTypos(r.typos);
      save({ answer: said, attemptNo: n });
    } else {
      const filled = expectedBlanks.map((_, i) => blanks[i] ?? "");
      if (filled.every((b) => !b.trim())) return;
      const ok = checkBlanks(filled, expectedBlanks);
      correct = ok.every(Boolean);
      wrongCount = ok.filter((x) => !x).length;
      setBlankOk(ok);
      save({ answer: filled, attemptNo: n });
    }
    setAttempts(n);

    if (!correct) {
      const msg = listeningScold(severity, n, wrongCount);
      setScold(msg);
      setStatus("wrong");
      const parts: SpeechPart[] = coachVoice ? [{ text: msg, lang: "es" }] : [];
      parts.push({ text, lang: "en", rate: speed });
      void speakSequence(parts);
      setTimeout(() => (mode === "dictado" ? inputRef.current : firstBlankRef.current)?.focus(), 0);
      return;
    }

    const msg = praise(n);
    setScold(null);
    setCoachMsg(msg);
    setStatus("done");
    setResults((r) => [...r, { firstTry: n === 1 && !usedCaptions, captions: usedCaptions }]);
    if (coachVoice) void speakSequence([{ text: msg, lang: "es" }]);
  }

  function next() {
    const nextIndex = index + 1;
    resetItem();
    setIndex(nextIndex);
    const nextItem = items[nextIndex];
    if (nextItem) {
      // Clic del usuario: el navegador permite reproducir audio aquí.
      setHeard(true);
      void speak(plainText(nextItem.marked), speed, "en");
      setTimeout(() => (mode === "dictado" ? inputRef.current : firstBlankRef.current)?.focus(), 0);
    } else {
      void stopSpeaking();
    }
  }

  async function dictate() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    setError(null);
    await stopSpeaking();
    setListening(true);
    const l = listen((partial) => setAnswer(partial));
    rec.current = l;
    try {
      const said = await l.result;
      setAnswer(said);
      if (said) check(said);
    } catch (e) {
      setError(e instanceof SpeechError ? e.message : "No se pudo usar el micrófono.");
    } finally {
      setListening(false);
      rec.current = null;
    }
  }

  function changeMode(m: ListeningMode) {
    if (m === mode) return;
    setMode(m);
    resetItem();
  }

  const header = (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Escucha</h1>
          <p className="text-sm text-ink-2">{mastered} {mastered === 1 ? "frase dominada" : "frases dominadas"} · escucha, escribe y corrige.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (coachVoice) void stopSpeaking();
            setCoachVoice(!coachVoice);
          }}
          aria-pressed={coachVoice}
          aria-label={coachVoice ? "Silenciar la voz del coach" : "Activar la voz del coach"}
          className={`grid size-10 place-items-center rounded-2xl shadow-soft ${coachVoice ? "bg-brand-soft text-brand" : "bg-card text-ink-2"}`}
        >
          {coachVoice ? <Megaphone className="size-5" aria-hidden="true" /> : <MegaphoneOff className="size-5" aria-hidden="true" />}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-card p-1 shadow-soft" role="group" aria-label="Modo de práctica">
        {([
          ["dictado", "Dictado"],
          ["completar", "Completa la frase"],
        ] as const).map(([m, label]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => changeMode(m)} className={`rounded-xl px-3 py-2 text-sm font-bold ${mode === m ? "bg-brand text-white" : "text-ink-2"}`}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );

  if (!item) {
    const first = results.filter((r) => r.firstTry).length;
    const withCaptions = results.filter((r) => r.captions).length;
    return (
      <div className="space-y-5">
        {header}
        <section className="animate-pop space-y-3 rounded-3xl bg-card p-6 text-center shadow-soft">
          <PartyPopper className="mx-auto size-12 text-brand" aria-hidden="true" />
          <h2 className="text-xl font-extrabold">¡Sesión de escucha terminada!</h2>
          <p className="text-ink-2">
            {results.length} frases · {first} a la primera sin subtítulos{withCaptions ? ` · ${withCaptions} con subtítulos` : ""}.
          </p>
          <p className="text-ink-2">
            {withCaptions ? "Las que hiciste con subtítulos volverán a salir hasta que las entiendas solo de oído." : "Para subir de dificultad, prueba la velocidad 1.2×."}
          </p>
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setResults([]);
              resetItem();
              setHeard(false);
              router.refresh();
            }}
            className="inline-block rounded-2xl bg-brand px-4 py-2.5 font-bold text-white shadow-brand"
          >
            Otra sesión
          </button>
          <GenerateButton
            kind="LISTENING"
            label="Crear 10 frases nuevas con IA"
            onDone={() => {
              setIndex(0);
              setResults([]);
              resetItem();
              setHeard(false);
            }}
          />
        </section>
      </div>
    );
  }

  const progress = Math.round((index / items.length) * 100);
  const showText = captions || revealed || status === "done";

  return (
    <div className="space-y-5">
      {header}
      <div>
        <div className="flex justify-between text-sm font-semibold text-ink-2">
          <span>
            Frase {index + 1} de {items.length}
          </span>
          <span>Nivel {item.level}</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la sesión">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <article key={item.id + mode} aria-label="Ejercicio de escucha" className="animate-pop space-y-4 rounded-3xl bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => play()} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
            {heard ? <RotateCcw className="size-5" aria-hidden="true" /> : <Headphones className="size-5" aria-hidden="true" />}
            {heard ? "Repetir" : "Escuchar"}
          </button>
          <div className="flex rounded-2xl bg-bg p-1" role="group" aria-label="Velocidad">
            {SPEEDS.map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} aria-label={`Velocidad ${s}×`} onClick={() => setSpeed(String(s))} className={`rounded-xl px-2.5 py-2 text-sm font-bold ${speed === s ? "bg-card text-brand shadow-soft" : "text-ink-2"}`}>
                {s}×
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={captions}
            onClick={() => {
              setCaptions(!captions);
              if (!captions && status !== "done") setUsedCaptions(true);
            }}
            className={`flex items-center gap-1 rounded-2xl px-3 py-3 text-sm font-semibold ${captions ? "bg-warn-soft text-warn-ink" : "bg-bg text-ink-2"}`}
          >
            <Captions className="size-4" aria-hidden="true" /> Subtítulos
          </button>
        </div>
        {replays > 0 && <p className="text-xs text-ink-2">Repeticiones: {replays}</p>}

        {showText && (
          <p data-testid="subtitulos" className="rounded-2xl bg-bg p-3 text-lg">
            {text}
            {status !== "done" && <span className="mt-1 block text-xs font-semibold text-warn-ink">{revealed ? "Esta es la frase. Escríbela tú para continuar." : "Con subtítulos cuenta como ayuda: volverá a salir."}</span>}
          </p>
        )}

        {mode === "dictado" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (status !== "done") check();
            }}
            className="space-y-3"
          >
            <label htmlFor="dictado" className="text-xs font-bold uppercase tracking-wide text-ink-2">
              Escribe lo que escuchas
            </label>
            <div className="flex gap-2">
              <textarea
                id="dictado"
                ref={inputRef}
                value={answer}
                readOnly={status === "done"}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (status !== "done") check();
                  }
                }}
                rows={2}
                autoComplete="off"
                autoCapitalize="sentences"
                spellCheck={false}
                className={`min-w-0 flex-1 resize-none rounded-2xl border-2 bg-card px-4 py-3 text-lg ${status === "wrong" ? "border-bad" : status === "done" ? "border-ok" : "border-edge"}`}
              />
              {voiceOk && status !== "done" && (
                <button type="button" onClick={dictate} aria-pressed={listening} aria-label={listening ? "Detener" : "Dictar por voz"} className={`grid size-14 place-items-center self-start rounded-2xl text-white shadow-brand ${listening ? "animate-pulse bg-bad" : "bg-brand"}`}>
                  {listening ? <Square className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
                </button>
              )}
            </div>
            {status !== "done" && (
              <button type="submit" disabled={!answer.trim()} className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand disabled:opacity-40">
                Comprobar
              </button>
            )}
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (status !== "done") check();
            }}
            className="space-y-3"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-ink-2">Completa los huecos con lo que escuchas</p>
            <p className="text-lg leading-[2.6]">
              {(() => {
                let b = -1;
                return segs.map((g, i) => {
                  if (!g.blank) return <span key={i}>{g.text}</span>;
                  b++;
                  const k = b;
                  const bad = blankOk && !blankOk[k];
                  return (
                    <input
                      key={i}
                      ref={k === 0 ? firstBlankRef : undefined}
                      aria-label={`Hueco ${k + 1}`}
                      value={status === "done" ? g.text : (blanks[k] ?? "")}
                      readOnly={status === "done"}
                      onChange={(e) => {
                        const v = [...blanks];
                        v[k] = e.target.value;
                        setBlanks(v);
                      }}
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      size={Math.max(6, g.text.length + 2)}
                      className={`mx-1 rounded-xl border-2 bg-card px-2 py-1 text-center font-semibold ${status === "done" || (blankOk && blankOk[k]) ? "border-ok text-ok-ink" : bad ? "border-bad" : "border-edge"}`}
                    />
                  );
                });
              })()}
            </p>
            {status !== "done" && (
              <button type="submit" disabled={blanks.every((x) => !x?.trim())} className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand disabled:opacity-40">
                Comprobar
              </button>
            )}
          </form>
        )}

        {status === "done" && (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-lg font-extrabold text-ok-ink">
              <CheckCircle2 className="size-6" aria-hidden="true" /> {coachMsg}
            </p>
            <p className="text-ink-2">
              <span className="font-semibold">En español:</span> {item.es}
            </p>
            {typos.length > 0 && <p className="rounded-2xl bg-warn-soft p-3 text-sm font-semibold text-warn-ink">Aceptada, pero ojo con la ortografía: {typos.map((t) => `«${t}»`).join(", ")}.</p>}
            <button type="button" onClick={next} autoFocus className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
              {index + 1 < items.length ? "Siguiente frase" : "Ver resultado"}
            </button>
          </div>
        )}
      </article>

      <div aria-live="polite" className="space-y-3">
        {status === "wrong" && scold && (
          <p role="alert" className={`flex items-start gap-2 rounded-2xl p-3 font-bold animate-shake ${severity === "DURO" ? "bg-bad text-white" : severity === "FIRME" ? "bg-bad-soft text-bad-ink" : "bg-warn-soft text-warn-ink"}`}>
            <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> {scold}
          </p>
        )}
        {status === "wrong" && mode === "dictado" && diff && (
          <div className="rounded-2xl bg-card p-3 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-2">Tu dictado</p>
            <p className="mt-1 text-lg leading-relaxed" data-testid="diff-dictado">
              {diff.map((t, i) =>
                t.type === "same" ? (
                  <span key={i}>{t.text} </span>
                ) : t.type === "del" ? (
                  <del key={i} className="mr-1 rounded bg-bad-soft px-1 text-bad-ink">
                    {t.text}
                  </del>
                ) : (
                  <ins key={i} className="mr-1 rounded bg-ok-soft px-1 font-bold text-ok-ink no-underline">
                    {revealed ? t.text : "____"}
                  </ins>
                ),
              )}
            </p>
            <p className="mt-2 text-xs text-ink-2">Tachado: sobra o está mal. «____»: te faltó una palabra. Escucha otra vez y corrige.</p>
          </div>
        )}
        {status === "wrong" && mode === "completar" && revealed && (
          <p className="rounded-2xl bg-card p-3 shadow-soft">
            Respuesta: <strong>{expectedBlanks.join(" · ")}</strong>. Escríbela tú para continuar.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-bad-soft p-3 font-semibold text-bad-ink">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
