import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

/** Encabezado con botón de volver. */
export function BackHeader({ href, label, title, children }: { href: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={href} aria-label={label} className="btn-icon">
        <ChevronLeft className="size-5" aria-hidden="true" />
      </Link>
      <h1 className="display-title min-w-0 flex-1 text-[30px]">{title}</h1>
      {children}
    </div>
  );
}
