"use client";
import { useActionState } from "react";
import { SEVERITIES, SEVERITY_LABELS, fallbackScold } from "@/lib/coach/persona";
import { LEVELS, type Settings } from "@/lib/settings/schema";
import { saveSettings, type SettingsState } from "./actions";

const TIME_ZONES = ["America/Bogota", "America/Mexico_City", "America/Lima", "America/Santiago", "America/Argentina/Buenos_Aires", "America/Caracas", "America/New_York", "Europe/Madrid", "UTC"];

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} className="mt-1 text-sm text-danger">{msg}</p> : null;
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  const e = state.errors ?? {};
  const zones = TIME_ZONES.includes(initial.timeZone) ? TIME_ZONES : [initial.timeZone, ...TIME_ZONES];

  return (
    <form action={action} className="space-y-8">
      <fieldset aria-describedby={e.severity ? "err-severity" : undefined}>
        <legend className="text-xl font-bold">¿Qué tan duro quieres que te regañe?</legend>
        <p className="mt-1 max-w-prose text-ink-soft">
          Cuando pronuncies o escribas mal, el coach te regaña y te hace repetir hasta que lo hagas bien. Regaña el error, nunca a ti.
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {SEVERITIES.map((s) => (
            <label key={s} className="flex cursor-pointer flex-col rounded-md border border-rule bg-panel p-4 has-[:checked]:border-alert has-[:checked]:bg-alert-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-line">
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="severity" value={s} defaultChecked={initial.severity === s} className="size-4 accent-alert" />
                {SEVERITY_LABELS[s].label}
              </span>
              <span className="mt-1 text-sm text-ink-soft">{SEVERITY_LABELS[s].description}</span>
              <span className="mt-2 text-sm italic">“{fallbackScold(s, 2, 2)}”</span>
            </label>
          ))}
        </div>
        <FieldError id="err-severity" msg={e.severity} />
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="maxAttempts" className="block font-semibold">Intentos antes de ver la respuesta</label>
          <input id="maxAttempts" name="maxAttempts" type="number" min={0} max={10} defaultValue={initial.maxAttempts} aria-describedby="ayuda-intentos" className="mt-1 w-32 rounded-md border border-rule bg-panel px-3 py-2" />
          <p id="ayuda-intentos" className="mt-1 text-sm text-ink-soft">0 = nunca te muestra la respuesta: repites hasta lograrlo.</p>
          <FieldError id="err-maxAttempts" msg={e.maxAttempts} />
        </div>
        <div>
          <label htmlFor="dailyGoalMinutes" className="block font-semibold">Meta diaria (minutos)</label>
          <input id="dailyGoalMinutes" name="dailyGoalMinutes" type="number" min={30} max={720} step={30} defaultValue={initial.dailyGoalMinutes} className="mt-1 w-32 rounded-md border border-rule bg-panel px-3 py-2" />
          <FieldError id="err-goal" msg={e.dailyGoalMinutes} />
        </div>
        <div>
          <label htmlFor="level" className="block font-semibold">Nivel actual</label>
          <select id="level" name="level" defaultValue={initial.level} aria-describedby="ayuda-nivel" className="mt-1 rounded-md border border-rule bg-panel px-3 py-2">
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <p id="ayuda-nivel" className="mt-1 text-sm text-ink-soft">El examen semanal lo ajustará automáticamente.</p>
          <FieldError id="err-level" msg={e.level} />
        </div>
        <div>
          <label htmlFor="timeZone" className="block font-semibold">Zona horaria</label>
          <select id="timeZone" name="timeZone" defaultValue={initial.timeZone} className="mt-1 rounded-md border border-rule bg-panel px-3 py-2">
            {zones.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <FieldError id="err-tz" msg={e.timeZone} />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className="rounded-md bg-line px-5 py-3 font-semibold text-white disabled:opacity-60">
          {pending ? "Guardando…" : "Guardar ajustes"}
        </button>
        <p aria-live="polite" className="text-line">{state.ok ? "Ajustes guardados." : ""}</p>
      </div>
    </form>
  );
}
