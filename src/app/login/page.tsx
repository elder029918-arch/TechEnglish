import { Suspense } from "react";
import { BrandMark } from "@/components/BrandMark";
import { safeNext } from "@/lib/auth/safeNext";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar · TechEnglish Coach" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={safeNext(Array.isArray(next) ? next[0] : next)} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main id="contenido" className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-5 pt-[max(env(safe-area-inset-top),2rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
      <span aria-hidden="true" className="margin-line !left-1 md:!left-[-0.5rem]" />
      {/* Portada de la libreta: tinta, nombre en letras de marcador y la letra del DT. */}
      <div className="on-dark relative -rotate-1 rounded-[6px] bg-bar px-5 pt-6 pb-5 text-on-bar">
        <span aria-hidden="true" className="tape tape-l" />
        <span aria-hidden="true" className="tape tape-r" />
        <div className="flex items-center gap-4">
          <BrandMark className="size-20" />
          <div className="min-w-0">
            <h1 className="font-display text-[40px] leading-[0.9] font-black text-on-bar">TechEnglish Coach</h1>
            <p className="hand mt-1 !text-[#ff9a9a] text-[20px] leading-tight">La libreta del DT</p>
          </div>
        </div>
        <p className="mt-4 text-[15px] text-on-bar-2">Inglés para soporte técnico. Medimos tu nivel real y desde ahí te llevo a B2 o más. Te corrijo en español y no te dejo avanzar hasta que lo digas bien.</p>
      </div>
      <figure className="sheet p-4">
        <blockquote lang="en" className="w-fit max-w-[92%] rounded-[3px_12px_12px_12px] border-2 border-dashed border-rule bg-bg px-4 py-3 text-[15px]">
          Hi, thanks for calling the help desk. What error message do you see?
        </blockquote>
        <figcaption className="mt-2 text-sm text-ink-2">Así empiezan tus llamadas de práctica.</figcaption>
      </figure>
      <div className="sheet p-5">
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
