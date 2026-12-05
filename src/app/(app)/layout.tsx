import { Suspense } from "react";
import { AppNav } from "@/components/AppNav";
import { requireProfile } from "@/lib/auth/user";

async function UserBar() {
  const profile = await requireProfile();
  return (
    <>
      <span className="rounded-sm bg-white/15 px-2 py-0.5 text-sm font-semibold" title="Nivel estimado">
        Nivel {profile.level}
      </span>
      <form action="/auth/signout" method="post" className="ml-auto flex items-center gap-3 text-sm">
        <span className="hidden text-white/80 sm:inline">{profile.email}</span>
        <button type="submit" className="rounded border border-white/40 px-3 py-1.5 hover:bg-white/10">
          Cerrar sesión
        </button>
      </form>
    </>
  );
}

function PageLoading() {
  return <p className="text-ink-soft" role="status">Cargando…</p>;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <p className="text-lg font-bold">TechEnglish Coach</p>
          <Suspense fallback={null}>
            <UserBar />
          </Suspense>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row">
        <AppNav />
        <main id="contenido" className="min-w-0 flex-1" tabIndex={-1}>
          <Suspense fallback={<PageLoading />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
