"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, House, LayoutGrid, Layers, UserRound } from "lucide-react";
import { TABS, isTabActive } from "@/lib/tabs";
import { BrandMark } from "./BrandMark";
import { FocusSoundToggle } from "./FocusSound";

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
        <div className="on-dark sticky top-6 space-y-5 rounded-[6px] bg-bar p-4 text-on-bar">
          <Link href="/" className="font-display flex items-center gap-3 text-2xl leading-none font-black">
            <BrandMark className="size-11" />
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
                    className={`flex min-h-11 items-center gap-3 rounded-[3px_10px_5px_9px] px-3 py-2.5 font-bold transition-colors ${
                      active ? "bg-yellow text-[#14213d]" : "text-on-bar-2 hover:bg-white/10 hover:text-on-bar"
                    }`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-white/15 pt-3">
            <FocusSoundToggle />
          </div>
        </div>
      </nav>

      <nav
        aria-label="Principal"
        className="on-dark fixed inset-x-0 bottom-0 z-40 bg-bar pb-[env(safe-area-inset-bottom)] text-on-bar md:hidden"
      >
        <ul className="mx-auto flex max-w-lg justify-around px-1">
          {TABS.map((t) => {
            const Icon = ICONS[t.icon];
            const active = pathname !== null && isTabActive(t.href, pathname);
            return (
              <li key={t.href} className="flex-1">
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-bold ${active ? "text-yellow" : "text-on-bar-2"}`}
                >
                  {active && <span aria-hidden="true" className="absolute inset-x-3 top-0 h-[3px] rounded-b bg-yellow" />}
                  <Icon className="size-[22px]" aria-hidden="true" />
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
