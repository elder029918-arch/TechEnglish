"use client";

import { ScoldBanner } from "@/components/coach/ScoldBanner";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Captions, CheckCircle2, Headphones, Megaphone, MegaphoneOff, Mic, PartyPopper, RotateCcw, Square } from "lucide-react";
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
          <h1 className="display-title text-[36px]">Escucha</h1>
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
          className={`btn-icon ${coachVoice ? "!bg-yellow !text-[#14213d]" : "text-ink-2"}`}
        >
          {coachVoice ? <Megaphone className="size-5" aria-hidden="true" /> : <MegaphoneOff className="size-5" aria-hidden="true" />}
        </button>
      </div>
      <div className="sheet grid grid-cols-2 gap-1 p-1" role="group" aria-label="Modo de práctica">
        {([
          ["dictado", "Dictado"],
          ["completar", "Completa la frase"],
        ] as const).map(([m, label]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => changeMode(m)} className={`min-h-11 rounded-[3px_8px_4px_7px] px-3 py-2 text-sm font-bold ${mode === m ? "bg-ink text-on-ink" : "text-ink-2"}`}>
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
        <section className="sheet animate-pop space-y-3 p-6 text-center">
          <PartyPopper className="mx-auto size-12 text-pitch" aria-hidden="true" />
          <h2 className="display-title text-[30px]">¡Sesión de escucha terminada!</h2>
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
            className="btn-primary px-5"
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
        <div className="bar-track mt-2 h-3" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la sesión">
          <div className="bar-fill transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <article key={item.id + mode} aria-label="Ejercicio de escucha" className="sheet animate-pop space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => play()} className="btn-primary flex flex-1 items-center justify-center gap-2 px-4 py-3">
            {heard ? <RotateCcw className="size-5" aria-hidden="true" /> : <Headphones className="size-5" aria-hidden="true" />}
            {heard ? "Repetir" : "Escuchar"}
          </button>
          <div className="flex rounded-hand-sm border-2 border-line bg-bg p-0.5" role="group" aria-label="Velocidad">
            {SPEEDS.map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} aria-label={`Velocidad ${s}×`} onClick={() => setSpeed(String(s))} className={`min-h-10 rounded-[3px_8px_4px_7px] px-2.5 py-1.5 text-sm font-bold ${speed === s ? "bg-ink text-on-ink" : "text-ink-2"}`}>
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
            className={`btn-secondary !px-3 !text-sm ${captions ? "!bg-yellow !text-[#14213d]" : ""}`}
          >
            <Captions className="size-4" aria-hidden="true" /> Subtítulos
          </button>
        </div>
        {replays > 0 && <p className="text-xs text-ink-2">Repeticiones: {replays}</p>}

        {showText && (
          <p data-testid="subtitulos" className="note-ink p-3 text-lg">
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
            <label htmlFor="dictado" className="text-sm font-bold text-ink-2">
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
                className={`min-w-0 flex-1 resize-none rounded-hand-sm border-2 bg-card px-4 py-3 text-lg ${status === "wrong" ? "border-bad" : status === "done" ? "border-ok" : "border-line"}`}
              />
              {voiceOk && status !== "done" && (
                <button type="button" onClick={dictate} aria-pressed={listening} aria-label={listening ? "Detener" : "Dictar por voz"} className={`grid size-14 place-items-center self-start rounded-hand-sm border-2 border-line ${listening ? "animate-pulse bg-[#d7262c] text-white" : "bg-yellow text-[#14213d]"}`}>
                  {listening ? <Square className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
                </button>
              )}
            </div>
            {status !== "done" && (
              <button type="submit" disabled={!answer.trim()} className="btn-primary w-full px-4 py-3 disabled:opacity-40">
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
            <p className="text-xs font-bold text-ink-2">Completa los huecos con lo que escuchas</p>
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
                      className={`mx-1 rounded-hand-sm border-2 bg-card px-2 py-1 text-center font-semibold ${status === "done" || (blankOk && blankOk[k]) ? "border-ok text-ok-ink" : bad ? "border-bad" : "border-line"}`}
                    />
                  );
                });
              })()}
            </p>
            {status !== "done" && (
              <button type="submit" disabled={blanks.every((x) => !x?.trim())} className="btn-primary w-full px-4 py-3 disabled:opacity-40">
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
            {typos.length > 0 && <p className="note-warn p-3 text-sm font-semibold">Aceptada, pero ojo con la ortografía: {typos.map((t) => `«${t}»`).join(", ")}.</p>}
            <button type="button" onClick={next} autoFocus className="btn-primary w-full px-4 py-3">
              {index + 1 < items.length ? "Siguiente frase" : "Ver resultado"}
            </button>
          </div>
        )}
      </article>

      <div aria-live="polite" className="space-y-3">
        {status === "wrong" && scold && (
          <ScoldBanner ok={false} message={scold} severity={severity} />
        )}
        {status === "wrong" && mode === "dictado" && diff && (
          <div className="sheet p-3">
            <p className="text-xs font-bold text-ink-2">Tu dictado</p>
            <p className="mt-1 text-lg leading-relaxed" data-testid="diff-dictado">
              {diff.map((t, i) =>
                t.type === "same" ? (
                  <span key={i}>{t.text} </span>
                ) : t.type === "del" ? (
                  <del key={i} className="pen-strike mr-1.5 text-ink-2 no-underline">
                    {t.text}
                  </del>
                ) : (
                  <ins key={i} className="hand mr-1 text-[1.1em] font-bold no-underline">
                    {revealed ? t.text : "____"}
                  </ins>
                ),
              )}
            </p>
            <p className="mt-2 text-xs text-ink-2">Tachado: sobra o está mal. «____»: te faltó una palabra. Escucha otra vez y corrige.</p>
          </div>
        )}
        {status === "wrong" && mode === "completar" && revealed && (
          <p className="sheet p-3">
            Respuesta: <strong>{expectedBlanks.join(" · ")}</strong>. Escríbela tú para continuar.
          </p>
        )}
        {error && (
          <p role="alert" className="note-bad p-3 font-semibold">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
