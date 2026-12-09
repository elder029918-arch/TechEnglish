import { Suspense } from "react";
import { AppNav, NavBar } from "@/components/AppNav";
import { PageSkeleton } from "@/components/PageSkeleton";
import { XpTracker } from "@/components/XpTracker";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl gap-8 px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-28 md:px-6 md:pt-6 md:pb-10">
      {/* La ruta actual solo se conoce al pedir la página: Suspense evita bloquear el prerender. */}
      <Suspense fallback={<NavBar pathname={null} />}>
        <AppNav />
      </Suspense>
      <Suspense fallback={null}>
        <XpTracker />
      </Suspense>
      <main id="contenido" className="relative mx-auto w-full max-w-2xl min-w-0 flex-1 pl-6 md:pl-0" tabIndex={-1}>
        <span aria-hidden="true" className="margin-line" />
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </main>
    </div>
  );
}
