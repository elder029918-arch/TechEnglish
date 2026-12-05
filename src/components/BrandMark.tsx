import { Headset } from "lucide-react";

/** Logo: auricular de soporte sobre cuadro con degradado. */
export function BrandMark({ className = "size-12" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`bg-hero grid shrink-0 place-items-center rounded-[30%] text-white shadow-brand ${className}`}>
      <Headset className="size-[55%]" strokeWidth={2.2} />
    </span>
  );
}
