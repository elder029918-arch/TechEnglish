import { Suspense } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { ModuleIcon } from "@/components/ModuleIcon";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { allLessons } from "@/lib/beginner/curriculum";
import { isYouth, onPath } from "@/lib/beginner/profile";
import { doneCount } from "@/lib/beginner/progress";
import { loadDone } from "@/lib/beginner/save";
import { MODULES } from "@/lib/modules";

function BeginnerCard({ done, total, first }: { done: number; total: number; first: boolean }) {
  return (
    <li className={first ? "col-span-2 sm:col-span-3" : ""}>
      <Link href="/principiante" className={`sheet flex h-full items-center gap-3 p-3.5 transition-transform active:scale-[0.97]`}>
        <span className="grid size-11 shrink-0 place-items-center rounded-[4px_10px_5px_9px] bg-bar text-yellow">
          <GraduationCap className="size-6" aria-hidden="true" />
        </span>
        <span>
          <span className="font-display block text-[24px] leading-none font-black"><span className={first ? "highlighter" : ""}>Principiante: inglés desde cero</span></span>
          <span className="mt-1 block text-sm leading-snug text-ink-2">{done} de {total} lecciones</span>
        </span>
      </Link>
    </li>
  );
}

async function PracticarContent() {
  const profile = await requireProfile();
  const done = await loadDone(profile.id);
  const first = isYouth(profile.birthYear, new Date()) || onPath(profile);
  const card = <BeginnerCard key="principiante" done={doneCount(done)} total={allLessons().length} first={first} />;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {first && card}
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
      {!first && card}
    </ul>
  );
}

export default function PracticarPage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="display-title text-[40px]">Practicar</h1>
        <p className="hand -rotate-1 text-[20px] leading-tight">Elige la jugada de hoy.</p>
      </header>
      <Suspense fallback={<PageSkeleton />}>
        <PracticarContent />
      </Suspense>
    </div>
  );
}
