import Link from "next/link";
import { ChevronLeft, Construction } from "lucide-react";
import { moduleByHref } from "@/lib/modules";
import { ModuleIcon } from "./ModuleIcon";

export function ComingSoon({ href }: { href: string }) {
  const m = moduleByHref(href)!;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/practicar" aria-label="Volver a Practicar" className="grid size-10 place-items-center rounded-2xl bg-card shadow-soft">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
        <h1 className="text-[22px] font-extrabold tracking-tight">{m.title}</h1>
      </div>
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-card p-8 text-center shadow-soft">
        <span className="grid size-20 place-items-center rounded-3xl bg-brand-soft text-brand">
          <ModuleIcon name={m.icon} className="size-9" />
        </span>
        <p className="text-ink-2">{m.summary}</p>
        <p className="flex items-center gap-2 rounded-full bg-warn-soft px-4 py-2 text-sm font-bold text-warn-ink">
          <Construction className="size-4" aria-hidden="true" /> Se construye en la etapa {m.stage}
        </p>
      </div>
    </div>
  );
}
