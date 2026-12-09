/** Marcador de estadio pegado con cinta: tus XP de hoy contra la meta diaria. */
export function Scoreboard({ xp, goal, streak, half }: { xp: number; goal: number; streak: number; half: string }) {
  const pct = Math.min(100, Math.round((xp / Math.max(1, goal)) * 100));
  return (
    <section aria-labelledby="xp-titulo" className="scoreboard on-dark px-4 pt-3 pb-3.5">
      <span aria-hidden="true" className="tape tape-l" />
      <span aria-hidden="true" className="tape tape-r" />
      <h2 id="xp-titulo" className="sr-only">XP de hoy</h2>
      <div aria-hidden="true" className="font-display flex justify-between text-[15px] font-extrabold text-on-bar-2">
        <span>Tú</span>
        <span>{half}</span>
        <span>Meta</span>
      </div>
      <div aria-hidden="true" className="font-display flex items-baseline justify-between leading-[0.9] font-black">
        <span className="text-[68px] text-yellow">{xp}</span>
        <span className="text-[34px] text-[#6f81a6]">–</span>
        <span className="text-[68px] text-on-bar">{goal}</span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-[3px] bg-[#2a3a5e]"
        role="progressbar"
        aria-label="Meta diaria de XP"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full bg-[#34c985]" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 text-sm font-bold">
        <span>
          🔥 {streak} {streak === 1 ? "día seguido" : "días"}
          {streak === 0 ? " · hoy empieza tu racha" : streak > 1 ? " seguidos sin faltar" : " sin faltar"}
        </span>
        <span className="text-on-bar-2" data-testid="xp-hoy">
          {xp} / {goal} XP
        </span>
      </div>
    </section>
  );
}
