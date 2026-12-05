export const TABS = [
  { href: "/", label: "Hoy", icon: "home" },
  { href: "/practicar", label: "Practicar", icon: "grid" },
  { href: "/vocabulario", label: "Tarjetas", icon: "cards" },
  { href: "/progreso", label: "Progreso", icon: "chart" },
  { href: "/perfil", label: "Perfil", icon: "user" },
] as const;

/** ¿La pestaña `href` está activa para la ruta actual? Las rutas de módulos activan "Practicar". */
export function isTabActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/practicar") {
    const own = ["/vocabulario", "/progreso", "/perfil"];
    return pathname.startsWith("/practicar") || (pathname !== "/" && !own.some((p) => pathname.startsWith(p)));
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
