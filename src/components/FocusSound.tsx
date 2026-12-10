"use client";
import { useId, useState, useSyncExternalStore } from "react";
import { Headphones, Pause, Play } from "lucide-react";
import { useStoredValue } from "@/lib/hooks/useStoredFlag";
import { FOCUS_SOUNDS, focusState, isFocusKind, playFocus, serverFocusState, setFocusVolume, stopFocus, subscribeFocus, type FocusKind } from "@/lib/focusSound/engine";

const KIND_KEY = "te:sonido";
const VOLUME_KEY = "te:sonido-volumen";

function useFocusSound() {
  const [rawKind, setRawKind] = useStoredValue(KIND_KEY, "marron");
  const [rawVolume, setRawVolume] = useStoredValue(VOLUME_KEY, "0.4");
  const kind: FocusKind = isFocusKind(rawKind) ? rawKind : "marron";
  const parsed = Number(rawVolume);
  const volume = Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 0.4;
  const state = useSyncExternalStore(subscribeFocus, focusState, serverFocusState);
  const [error, setError] = useState("");

  async function play(k: FocusKind = kind) {
    setError("");
    const ok = await playFocus(k, volume);
    if (!ok) setError("Este navegador no puede reproducir el sonido.");
  }
  function choose(k: FocusKind) {
    setRawKind(k);
    if (state.playing) void play(k);
  }
  function changeVolume(v: number) {
    setRawVolume(String(v));
    setFocusVolume(v);
  }
  return { kind, volume, playing: state.playing, error, play, stop: stopFocus, choose, changeVolume };
}

/** Panel completo: elegir sonido, volumen y empezar/parar. */
export function FocusSoundPanel() {
  const s = useFocusSound();
  const id = useId();
  const current = FOCUS_SOUNDS.find((x) => x.kind === s.kind)!;
  return (
    <section aria-labelledby={`${id}-titulo`} className="sheet p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`${id}-titulo`} className="display-title text-[26px]">
            Sonido para concentrarte
          </h2>
          <p className="mt-1 text-sm text-ink-2">Un fondo constante que tapa el ruido de alrededor. Sigue sonando mientras cambias de pantalla.</p>
        </div>
        <Headphones className="mt-1 size-6 shrink-0 text-ink-2" aria-hidden="true" />
      </div>

      <fieldset className="mt-3">
        <legend className="sr-only">Tipo de sonido</legend>
        <div className="grid grid-cols-2 gap-2">
          {FOCUS_SOUNDS.map((x) => (
            <label
              key={x.kind}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-[3px_10px_5px_9px] border-2 px-3 py-2 text-sm font-bold ${
                s.kind === x.kind ? "border-line bg-[var(--highlight)]" : "border-dashed border-rule"
              }`}
            >
              <input type="radio" name={`${id}-tipo`} value={x.kind} checked={s.kind === x.kind} onChange={() => s.choose(x.kind)} className="accent-[var(--ink)]" />
              {x.label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-2 text-sm text-ink-2">{current.description}</p>

      <div className="mt-3 flex items-center gap-3">
        <label htmlFor={`${id}-volumen`} className="text-sm font-bold">
          Volumen
        </label>
        <input
          id={`${id}-volumen`}
          type="range"
          min={0.05}
          max={1}
          step={0.05}
          value={s.volume}
          onChange={(e) => s.changeVolume(Number(e.target.value))}
          className="h-11 flex-1 accent-[var(--ink)]"
        />
      </div>

      <button type="button" onClick={() => (s.playing ? s.stop() : void s.play())} aria-pressed={s.playing} className={`${s.playing ? "btn-secondary" : "btn-primary"} mt-3 w-full`}>
        {s.playing ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5" aria-hidden="true" />}
        {s.playing ? "Pausar el sonido" : "Poner el sonido"}
      </button>
      {s.error && (
        <p role="alert" className="mt-2 text-sm font-bold text-bad-ink">
          {s.error}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-ink-2">
        Se pausa solo cuando el micrófono te escucha y baja cuando habla el coach. No usamos música con letra: compite con el inglés que estás aprendiendo.
      </p>
    </section>
  );
}

/** Botón rápido (barra lateral): pone o pausa el último sonido elegido. */
export function FocusSoundToggle({ className = "" }: { className?: string }) {
  const s = useFocusSound();
  const label = FOCUS_SOUNDS.find((x) => x.kind === s.kind)!.label;
  return (
    <button
      type="button"
      onClick={() => (s.playing ? s.stop() : void s.play())}
      aria-pressed={s.playing}
      aria-label={s.playing ? `Pausar el sonido (${label})` : `Poner el sonido (${label})`}
      className={`flex min-h-11 w-full items-center gap-3 rounded-[3px_10px_5px_9px] px-3 py-2.5 text-left text-sm font-bold ${
        s.playing ? "bg-yellow text-[#14213d]" : "text-on-bar-2 hover:bg-white/10 hover:text-on-bar"
      } ${className}`}
    >
      {s.playing ? <Pause className="size-5 shrink-0" aria-hidden="true" /> : <Headphones className="size-5 shrink-0" aria-hidden="true" />}
      <span className="min-w-0">
        <span className="block">{s.playing ? "Sonando" : "Sonido"}</span>
        <span className="block text-xs font-normal opacity-80">{label}</span>
      </span>
    </button>
  );
}
