import Link from "next/link";
import { MODULES } from "@/lib/modules";

export function ComingSoon({ href }: { href: string }) {
  const m = MODULES.find((x) => x.href === href)!;
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{m.title}</h1>
      <p className="max-w-prose text-ink-soft">{m.summary}</p>
      <p className="max-w-prose rounded-md border border-alert/40 bg-alert-soft p-4">
        Este módulo se construye en la etapa {m.stage}. Mientras tanto, revisa tus{" "}
        <Link href="/ajustes" className="font-semibold underline">ajustes del coach</Link>.
      </p>
    </div>
  );
}
