import { Suspense } from "react";
import { goalFor } from "@/lib/levels";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { ClipboardCheck, Gauge, LogOut } from "lucide-react";
import { ageFromBirthYear } from "@/lib/beginner/profile";
import { requireProfile } from "@/lib/auth/user";
import { SettingsForm } from "./SettingsForm";
import { FocusSoundPanel } from "@/components/FocusSound";

async function PerfilContent() {
  const p = await requireProfile();
  return (
    <div className="space-y-5">
      <h1 className="display-title text-[36px]">Perfil</h1>
      <section className="sheet flex items-center gap-4 p-4">
        <span aria-hidden="true" className="font-display grid size-14 shrink-0 place-items-center rounded-[4px_14px_6px_12px] bg-bar text-[34px] leading-none font-black text-yellow">
          {(p.displayName ?? p.email).charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display truncate text-[26px] leading-none font-black">{p.displayName ?? p.email}</p>
          <p className="text-sm text-ink-2">Nivel {p.level} · meta {goalFor(p.level)}</p>
        </div>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn-secondary !px-3 !text-sm">
            <LogOut className="size-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </form>
      </section>
      <Link href="/evaluacion" className="sheet flex min-h-14 items-center gap-3 p-4 font-bold active:scale-[0.98]">
        <ClipboardCheck className="size-5 text-pitch" aria-hidden="true" />
        {p.placedAt ? "Repetir la evaluación de nivel" : "Hacer la evaluación de nivel"}
      </Link>
      <Link href="/evaluacion/completa" className="sheet flex min-h-14 items-center gap-3 p-4 active:scale-[0.98]">
        <Gauge className="size-5 shrink-0 text-pitch" aria-hidden="true" />
        <span>
          <span className="block font-semibold">Evaluación completa: mi nivel real</span>
          <span className="block text-sm text-ink-2">Adaptativa, con escucha, lectura, hablar y escribir (20–25 min).</span>
        </span>
      </Link>
      <FocusSoundPanel />
      <SettingsForm
        initial={{ severity: p.severity, maxAttempts: p.maxAttempts, timeZone: p.timeZone, level: p.level, dailyGoalMinutes: p.dailyGoalMinutes, focus: p.focus, easyMode: p.easyMode, age: p.birthYear == null ? undefined : ageFromBirthYear(p.birthYear, new Date()) }}
      />
    </div>
  );
}

// Suspense propio: en la navegación entre pestañas el layout no se vuelve a renderizar,
// así que su Suspense no cubre esta página.
export default function PerfilPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PerfilContent />
    </Suspense>
  );
}
