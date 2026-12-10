"use client";
import { useActionState } from "react";
import { CircleCheck } from "lucide-react";
import { SEVERITIES, SEVERITY_LABELS, fallbackScold } from "@/lib/coach/persona";
import { LEVELS, type Settings } from "@/lib/settings/schema";
import { saveSettings, type SettingsState } from "./actions";
import { FOCUS_INFO, FOCUSES } from "@/lib/focus";

const TIME_ZONES = ["America/Bogota", "America/Mexico_City", "America/Lima", "America/Santiago", "America/Argentina/Buenos_Aires", "America/Caracas", "America/New_York", "Europe/Madrid", "UTC"];
const SEVERITY_EMOJI = { SUAVE: "🙂", FIRME: "😤", DURO: "🔥" } as const;
const field = "field mt-1.5";

function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-sm font-semibold text-bad-ink">{msg}</p> : null;
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  const e = state.errors ?? {};
  const zones = TIME_ZONES.includes(initial.timeZone) ? TIME_ZONES : [initial.timeZone, ...TIME_ZONES];

  return (
    <form action={action} className="space-y-5">
      <label className="sheet flex cursor-pointer gap-3 p-4 has-[:checked]:!border-ok has-[:checked]:!bg-ok-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ink">
        <input type="checkbox" name="easyMode" defaultChecked={initial.easyMode} className="mt-1 size-5 accent-[#0f7b4f]" />
        <span>
          <span className="block font-bold">🌱 Modo fácil (estoy empezando)</span>
          <span className="block text-sm text-ink-2">
            En las conversaciones te hablan con frases cortas y simples, ves la traducción y sugerencias de qué responder, solo te corrige lo básico y la voz va más
            despacio. Si fallas 2 veces, la conversación sigue.
          </span>
        </span>
      </label>

      <fieldset className="sheet p-4">
        <legend className="sr-only">¿Qué tan duro quieres que te regañe?</legend>
        <p aria-hidden="true" className="display-title text-[26px]">¿Qué tan duro quieres que te regañe?</p>
        <p className="mt-1 text-sm text-ink-2">
          Cuando pronuncies o escribas mal, el coach te regaña y te hace repetir hasta que lo hagas bien. Regaña el error, nunca a ti.
        </p>
        <div className="mt-4 space-y-3">
          {SEVERITIES.map((s) => (
            <label
              key={s}
              className="flex cursor-pointer gap-3 rounded-hand-sm border-2 border-dashed border-rule p-4 transition-colors has-[:checked]:border-solid has-[:checked]:border-line has-[:checked]:bg-warn-soft has-[:checked]:text-warn-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ink"
            >
              <input type="radio" name="severity" value={s} defaultChecked={initial.severity === s} className="mt-1 size-5 accent-[#14213d]" />
              <span>
                <span className="block font-bold">{SEVERITY_EMOJI[s]} {SEVERITY_LABELS[s].label}</span>
                <span className="block text-sm text-ink-2">{SEVERITY_LABELS[s].description}</span>
                <span className="mt-1 block text-sm italic">“{fallbackScold(s, 2, 2, 0)}”</span>
              </span>
            </label>
          ))}
        </div>
        <FieldError msg={e.severity} />
      </fieldset>

      <div className="sheet grid gap-4 p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="age" className="font-semibold">Edad</label>
          <input id="age" name="age" type="number" inputMode="numeric" min={6} max={99} defaultValue={initial.age} aria-describedby="ayuda-edad" className={field} />
          <p id="ayuda-edad" className="mt-1 text-sm text-ink-2">Con 16 años o menos, las conversaciones y el plan se adaptan a ti.</p>
          <FieldError msg={e.age} />
        </div>
        <div>
          <label htmlFor="maxAttempts" className="font-semibold">Intentos antes de ver la respuesta</label>
          <input id="maxAttempts" name="maxAttempts" type="number" inputMode="numeric" min={0} max={10} defaultValue={initial.maxAttempts} aria-describedby="ayuda-intentos" className={field} />
          <p id="ayuda-intentos" className="mt-1 text-sm text-ink-2">0 = nunca te la muestra: repites hasta lograrlo.</p>
          <FieldError msg={e.maxAttempts} />
        </div>
        <div>
          <label htmlFor="dailyGoalMinutes" className="font-semibold">Meta diaria (minutos)</label>
          <input id="dailyGoalMinutes" name="dailyGoalMinutes" type="number" inputMode="numeric" min={30} max={720} step={30} defaultValue={initial.dailyGoalMinutes} className={field} />
          <FieldError msg={e.dailyGoalMinutes} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="focus" className="font-semibold">Enfoque del contenido</label>
          <select id="focus" name="focus" defaultValue={initial.focus} aria-describedby="ayuda-enfoque" className={field}>
            {FOCUSES.map((f) => <option key={f} value={f}>{FOCUS_INFO[f].label}</option>)}
          </select>
          <p id="ayuda-enfoque" className="mt-1 text-sm text-ink-2">Soporte TI, inglés general (viajes, compras, salud, vida social) o mixto.</p>
          <FieldError msg={e.focus} />
        </div>
        <div>
          <label htmlFor="level" className="font-semibold">Nivel actual</label>
          <select id="level" name="level" defaultValue={initial.level} aria-describedby="ayuda-nivel" className={field}>
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <p id="ayuda-nivel" className="mt-1 text-sm text-ink-2">El examen semanal lo ajustará solo.</p>
          <FieldError msg={e.level} />
        </div>
        <div>
          <label htmlFor="timeZone" className="font-semibold">Zona horaria</label>
          <select id="timeZone" name="timeZone" defaultValue={initial.timeZone} className={field}>
            {zones.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <FieldError msg={e.timeZone} />
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Guardando…" : "Guardar ajustes"}
      </button>
      <p aria-live="polite" className="flex min-h-6 items-center justify-center gap-2 font-semibold text-ok-ink">
        {state.ok && (
          <>
            <CircleCheck className="size-5 animate-pop" aria-hidden="true" /> Ajustes guardados.
          </>
        )}
      </p>
    </form>
  );
}
