import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

/** Encabezado con botón de volver. */
export function BackHeader({ href, label, title, children }: { href: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={href} aria-label={label} className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card shadow-soft">
        <ChevronLeft className="size-5" aria-hidden="true" />
      </Link>
      <h1 className="min-w-0 flex-1 text-[22px] font-extrabold tracking-tight">{title}</h1>
      {children}
    </div>
  );
}
