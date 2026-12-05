function fmt(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m.toString().padStart(2, "0")} min` : `${h} h`;
}

/** Barra del día dividida en turno de mañana y de tarde. */
export function DayMeter({ minutes, goal }: { minutes: number; goal: number }) {
  const half = goal / 2;
  const morning = Math.min(minutes, half);
  const afternoon = Math.min(Math.max(minutes - half, 0), half);
  const pct = (v: number) => `${(v / half) * 100}%`;
  return (
    <section aria-labelledby="hoy-titulo" className="rounded-lg border border-rule bg-panel p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="hoy-titulo" className="text-xl font-bold">Turno de hoy</h2>
        <p className="text-ink-soft">
          <strong className="text-3xl text-ink">{fmt(minutes)}</strong> de {fmt(goal)}
        </p>
      </div>
      <div
        role="meter"
        aria-label="Minutos estudiados hoy"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(minutes, goal)}
        aria-valuetext={`${fmt(minutes)} de ${fmt(goal)}`}
        className="mt-4 grid grid-cols-2 gap-1.5"
      >
        {[
          { label: "Mañana", value: morning },
          { label: "Tarde", value: afternoon },
        ].map((b) => (
          <div key={b.label}>
            <div className="h-4 overflow-hidden rounded-sm bg-paper ring-1 ring-rule ring-inset">
              <div className="h-full bg-line" style={{ width: pct(b.value) }} />
            </div>
            <p className="mt-1 text-sm text-ink-soft">
              {b.label}: {fmt(b.value)} de {fmt(half)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
