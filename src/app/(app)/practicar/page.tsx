import Link from "next/link";
import { ModuleIcon } from "@/components/ModuleIcon";
import { MODULES } from "@/lib/modules";

export default function PracticarPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-[26px] font-extrabold tracking-tight">Practicar</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {MODULES.map((m) => (
          <li key={m.href}>
            <Link href={m.href} className="flex h-full flex-col gap-3 rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.97]">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                <ModuleIcon name={m.icon} className="size-6" />
              </span>
              <span>
                <span className="block font-bold">{m.title}</span>
                <span className="block text-sm leading-snug text-ink-2">{m.summary}</span>
              </span>
              {!m.ready && (
                <span className="mt-auto w-fit rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-bold text-warn-ink">Etapa {m.stage}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
