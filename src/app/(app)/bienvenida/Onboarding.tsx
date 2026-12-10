"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const OPTIONS = [
  { value: "CERO", label: "Desde cero", help: "No sé nada o casi nada" },
  { value: "INTERMEDIO", label: "Intermedio", help: "Entiendo palabras y frases sueltas" },
  { value: "MEDIO", label: "Medio", help: "Puedo hablar de cosas sencillas" },
  { value: "AVANZADO", label: "Avanzado", help: "Me defiendo bien" },
] as const;

type Knowledge = (typeof OPTIONS)[number]["value"];

/** Dos preguntas: la edad y cuánto inglés sabes. Con «Desde cero» se empieza sin prueba. */
export function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [age, setAge] = useState("");
  const [knowledge, setKnowledge] = useState<Knowledge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const stepRef = useRef<HTMLLegendElement>(null);

  const ageNumber = Number(age);
  const ageOk = age.trim() !== "" && Number.isInteger(ageNumber) && ageNumber >= 6 && ageNumber <= 99;

  function goStep2() {
    if (!ageOk) {
      setError("Escribe tu edad con un número entre 6 y 99.");
      return;
    }
    setError(null);
    setStep(2);
    setTimeout(() => stepRef.current?.focus(), 0);
  }

  async function submit() {
    if (!knowledge || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/bienvenida", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ age: ageNumber, knowledge }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "No se pudo guardar.");
      router.replace((data as { next: string }).next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar. Revisa tu conexión.");
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="display-title text-[40px]">Cuéntanos de ti</h1>
        <p className="hand -rotate-1 text-[20px] leading-tight">Dos preguntas y empezamos.</p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step === 1) goStep2();
          else void submit();
        }}
        className="sheet space-y-5 p-4"
        noValidate
      >
        <p className="text-sm font-bold text-ink-2">Paso {step} de 2</p>

        {step === 1 ? (
          <div className="space-y-2">
            <label htmlFor="edad" className="block text-xl font-bold">
              ¿Cuántos años tienes?
            </label>
            <input id="edad" type="number" inputMode="numeric" min={6} max={99} value={age} onChange={(e) => setAge(e.target.value)} className="field max-w-32 text-2xl" aria-describedby="edad-ayuda" autoFocus />
            <p id="edad-ayuda" className="text-sm text-ink-2">
              Solo guardamos tu edad para ajustar el tono de las lecciones. No pedimos nada más.
            </p>
          </div>
        ) : (
          <fieldset className="space-y-3">
            <legend ref={stepRef} tabIndex={-1} className="mb-1 text-xl font-bold outline-none">
              ¿Cuánto inglés sabes?
            </legend>
            <div role="radiogroup" className="space-y-2">
              {OPTIONS.map((o) => (
                <label key={o.value} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-hand-sm border-2 p-3.5 transition-colors ${knowledge === o.value ? "border-line bg-warn-soft" : "border-dashed border-rule"}`}>
                  <input type="radio" name="conocimiento" value={o.value} checked={knowledge === o.value} onChange={() => setKnowledge(o.value)} aria-labelledby={`nivel-${o.value}`} aria-describedby={`ayuda-${o.value}`} className="size-5 shrink-0 accent-[#14213d]" />
                  <span className="min-w-0">
                    <span id={`nivel-${o.value}`} className="block font-bold">
                      {o.label}
                    </span>
                    <span id={`ayuda-${o.value}`} className="block text-sm text-ink-2">
                      {o.help}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            <p className="text-sm text-ink-2">Con «Desde cero» empiezas en la lección 1, sin prueba. Con las otras opciones haremos una prueba corta para ver tu nivel.</p>
          </fieldset>
        )}

        {error && (
          <p role="alert" className="note-bad p-3">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          {step === 2 && (
            <button type="button" onClick={() => setStep(1)} className="btn-secondary" disabled={sending}>
              Atrás
            </button>
          )}
          <button type="submit" disabled={sending || (step === 2 && !knowledge)} className="btn-primary flex-1">
            {sending ? "Guardando…" : "Continuar"}
          </button>
        </div>
      </form>
    </div>
  );
}
