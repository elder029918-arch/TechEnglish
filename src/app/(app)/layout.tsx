import { Suspense } from "react";
import { AppNav } from "@/components/AppNav";

function PageLoading() {
  return (
    <div role="status" className="space-y-4" aria-label="Cargando">
      <div className="h-8 w-40 animate-pulse rounded-xl bg-card" />
      <div className="h-40 animate-pulse rounded-3xl bg-card" />
      <div className="h-24 animate-pulse rounded-3xl bg-card" />
    </div>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl gap-8 px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-28 md:px-6 md:pt-6 md:pb-10">
      <AppNav />
      <main id="contenido" className="mx-auto w-full max-w-2xl min-w-0 flex-1" tabIndex={-1}>
        <Suspense fallback={<PageLoading />}>{children}</Suspense>
      </main>
    </div>
  );
}
