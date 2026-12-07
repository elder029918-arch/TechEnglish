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
    <main id="contenido" className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-7 px-5 pt-[max(env(safe-area-inset-top),2rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
      <div className="flex flex-col items-center text-center">
        <BrandMark className="size-20" />
        <h1 className="mt-5 text-[30px] font-extrabold tracking-tight">TechEnglish Coach</h1>
        <p className="mt-2 text-ink-2">Inglés para soporte técnico. Medimos tu nivel real y desde ahí te llevo a B2 o más. Te corrijo en español y no te dejo avanzar hasta que lo digas bien.</p>
      </div>
      <figure className="rounded-3xl bg-card p-4 shadow-soft">
        <blockquote lang="en" className="w-fit max-w-[90%] rounded-2xl rounded-tl-md bg-bg px-4 py-3 text-[15px]">
          Hi, thanks for calling the help desk. What error message do you see?
        </blockquote>
        <figcaption className="mt-2 text-sm text-ink-2">Así empiezan tus llamadas de práctica.</figcaption>
      </figure>
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
