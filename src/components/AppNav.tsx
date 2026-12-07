"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, House, LayoutGrid, Layers, UserRound } from "lucide-react";
import { TABS, isTabActive } from "@/lib/tabs";
import { BrandMark } from "./BrandMark";

const ICONS = { home: House, grid: LayoutGrid, cards: Layers, chart: ChartNoAxesColumn, user: UserRound };

/** Pestañas inferiores en celular; barra lateral en pantallas grandes. */
export function AppNav() {
  return <NavBar pathname={usePathname()} />;
}

/** La barra en sí. Sin ruta (`null`) se dibuja sin pestaña activa: es el respaldo del Suspense. */
export function NavBar({ pathname }: { pathname: string | null }) {
  return (
    <>
      <nav aria-label="Principal" className="hidden w-60 shrink-0 md:block">
        <div className="sticky top-6 space-y-6">
          <Link href="/" className="flex items-center gap-3 font-extrabold">
            <BrandMark className="size-10" />
            TechEnglish Coach
          </Link>
          <ul className="space-y-1">
            {TABS.map((t) => {
              const Icon = ICONS[t.icon];
              const active = pathname !== null && isTabActive(t.href, pathname);
              return (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-semibold transition-colors ${
                      active ? "bg-card text-brand shadow-soft" : "text-ink-2 hover:bg-card/60 hover:text-ink"
                    }`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-lg justify-around px-1 pt-2 pb-2">
          {TABS.map((t) => {
            const Icon = ICONS[t.icon];
            const active = pathname !== null && isTabActive(t.href, pathname);
            return (
              <li key={t.href} className="flex-1">
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-semibold ${active ? "text-brand" : "text-ink-2"}`}
                >
                  <span
                    className={`grid h-8 w-14 place-items-center rounded-full transition-all duration-300 active:scale-90 ${
                      active ? "bg-brand-soft" : ""
                    }`}
                  >
                    <Icon className="size-[22px]" aria-hidden="true" />
                  </span>
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
