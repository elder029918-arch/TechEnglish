import Link from "next/link";
import { ModuleIcon } from "@/components/ModuleIcon";
import { MODULES } from "@/lib/modules";

export default function PracticarPage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="display-title text-[40px]">Practicar</h1>
        <p className="hand -rotate-1 text-[20px] leading-tight">Elige la jugada de hoy.</p>
      </header>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {MODULES.map((m) => (
          <li key={m.href}>
            <Link href={m.href} className="sheet flex h-full flex-col gap-3 p-3.5 transition-transform active:scale-[0.97]">
              <span className="grid size-11 place-items-center rounded-[4px_10px_5px_9px] bg-bar text-yellow">
                <ModuleIcon name={m.icon} className="size-6" />
              </span>
              <span>
                <span className="font-display block text-[24px] leading-none font-black">{m.title}</span>
                <span className="mt-1 block text-sm leading-snug text-ink-2">{m.summary}</span>
              </span>
              {!m.ready && <span className="tag mt-auto w-fit !border-warn !bg-warn-soft !text-warn-ink">Etapa {m.stage}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
