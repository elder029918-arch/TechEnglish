import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { LogOut } from "lucide-react";
import { requireProfile } from "@/lib/auth/user";
import { SettingsForm } from "./SettingsForm";

async function PerfilContent() {
  const p = await requireProfile();
  return (
    <div className="space-y-5">
      <h1 className="text-[26px] font-extrabold tracking-tight">Perfil</h1>
      <section className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-soft">
        <span aria-hidden="true" className="bg-hero grid size-14 place-items-center rounded-full text-xl font-extrabold text-white">
          {(p.displayName ?? p.email).charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{p.displayName ?? p.email}</p>
          <p className="text-sm text-ink-2">Nivel {p.level} · meta B2</p>
        </div>
        <form action="/auth/signout" method="post">
          <button type="submit" className="flex items-center gap-1.5 rounded-2xl bg-bg px-3 py-2 text-sm font-semibold text-ink-2 active:scale-95">
            <LogOut className="size-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </form>
      </section>
      <SettingsForm
        initial={{ severity: p.severity, maxAttempts: p.maxAttempts, timeZone: p.timeZone, level: p.level, dailyGoalMinutes: p.dailyGoalMinutes }}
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
