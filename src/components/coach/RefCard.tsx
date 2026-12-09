export type CardKind = "amarilla" | "roja";

/** Tarjeta del árbitro pegada junto a la corrección: amarilla al primer fallo del turno, roja a partir del segundo. */
export function RefCard({ kind, detail, note, className = "" }: { kind: CardKind; detail?: string; note: string; className?: string }) {
  const red = kind === "roja";
  return (
    <div
      data-testid="tarjeta-arbitro"
      className={`ref-card relative z-[1] flex min-h-36 w-[7.25rem] shrink-0 flex-col justify-between gap-2 p-2.5 ${red ? "bg-[#d7262c] text-white" : "bg-[#ffcc00] text-[#14213d]"}  ${className}`}
      style={{ "--tilt": "8deg" } as React.CSSProperties}
    >
      <b className="font-display text-[28px] leading-[0.9] font-black">{red ? "Roja" : "Amarilla"}</b>
      <span className="text-xs leading-snug font-bold">
        {detail && (
          <>
            <span lang="en">{detail}</span>
            <br />
          </>
        )}
        {note}
      </span>
    </div>
  );
}
