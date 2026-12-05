import { Suspense } from "react";
import { safeNext } from "@/lib/auth/safeNext";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar · TechEnglish Coach" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={safeNext(Array.isArray(next) ? next[0] : next)} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main id="contenido" className="mx-auto grid min-h-screen max-w-5xl items-center gap-10 px-4 py-10 md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-bold leading-tight">TechEnglish Coach</h1>
        <p className="mt-3 max-w-md text-lg text-ink-soft">
          Practica inglés de soporte técnico todos los días, de A2 a B2. Te corrijo en español y no te dejo avanzar hasta que lo digas bien.
        </p>
        <figure className="mt-6 max-w-md border-l-4 border-line pl-4">
          <blockquote lang="en" className="text-lg">
            “Hi, thanks for calling the help desk. Could you tell me what error message you see?”
          </blockquote>
          <figcaption className="mt-1 text-sm text-ink-soft">Así abrirás tus llamadas de práctica.</figcaption>
        </figure>
      </div>
      <div className="rounded-lg border border-rule bg-panel p-6">
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
