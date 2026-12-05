"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MODULES } from "@/lib/modules";

const LINKS = [{ href: "/", title: "Panel" }, ...MODULES, { href: "/ajustes", title: "Ajustes" }];

export function AppNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label="Módulos" className="md:w-60 md:shrink-0">
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-md border border-rule bg-panel px-4 py-3 font-semibold md:hidden"
        aria-expanded={open}
        aria-controls="lista-modulos"
        onClick={() => setOpen((o) => !o)}
      >
        Menú de módulos
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      <ul id="lista-modulos" className={`${open ? "block" : "hidden"} mt-2 space-y-0.5 md:mt-0 md:block`}>
        {LINKS.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`block border-l-4 px-3 py-2 ${
                  active
                    ? "border-line bg-line-soft font-semibold text-ink"
                    : "border-transparent text-ink-soft hover:border-rule hover:text-ink"
                }`}
              >
                {l.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
