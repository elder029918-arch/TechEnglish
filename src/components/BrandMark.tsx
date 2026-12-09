/** Logo: portada de libreta (tinta) con «TE» en letras de marcador y el margen rojo. */
export function BrandMark({ className = "size-12" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-[4px_12px_5px_11px] border-2 border-line bg-bar [container-type:inline-size] ${className}`}
    >
      <span className="absolute inset-y-0 left-[22%] w-[3px] bg-pen" />
      <span className="font-display pl-[18%] text-[50cqw] leading-none font-black text-yellow">TE</span>
    </span>
  );
}
