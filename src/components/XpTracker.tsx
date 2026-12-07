"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PartyPopper, Zap } from "lucide-react";

interface Xp {
  xp: number;
  goal: number;
  day: string;
}

/** Envíos que pueden dar XP (respuestas de ejercicios). */
const XP_ROUTES = /\/api\/(conversation|listening|reading|writing|pronunciation|interview|vocab\/review|errors|challenge|exam)/;
const COLORS = ["#4f46e5", "#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#ec4899"];

/**
 * Barra fina de XP de hoy (arriba de la pantalla), aviso «+10 XP» con cada acierto y
 * celebración con confeti cuando se cumple la meta diaria (una vez por día).
 */
export function XpTracker() {
  const pathname = usePathname();
  const [xp, setXp] = useState<Xp | null>(null);
  const [toast, setToast] = useState<{ id: number; gained: number } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const last = useRef<number | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/xp", { cache: "no-store" }).catch(() => null);
    if (!res?.ok) return;
    const data = (await res.json()) as Xp;
    const before = last.current;
    last.current = data.xp;
    setXp(data);
    if (before !== null && data.xp > before) {
      setToast({ id: Date.now(), gained: data.xp - before });
      const key = `meta-xp-${data.day}`;
      if (before < data.goal && data.xp >= data.goal && !localStorage.getItem(key)) {
        localStorage.setItem(key, "1");
        setCelebrate(true);
      }
    }
  }, []);

  // Al cambiar de página se vuelve a pedir el XP (después del render).
  useEffect(() => {
    const t = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(t);
  }, [pathname, refresh]);

  // Después de cada respuesta enviada se actualiza el XP (sin tocar el código de cada módulo).
  useEffect(() => {
    const original = window.fetch;
    const wrapped: typeof fetch = async (input, init) => {
      const res = await original(input, init);
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if ((init?.method ?? "GET").toUpperCase() === "POST" && XP_ROUTES.test(url) && res.ok) setTimeout(() => void refresh(), 150);
      return res;
    };
    window.fetch = wrapped;
    return () => {
      if (window.fetch === wrapped) window.fetch = original;
    };
  }, [refresh]);

  if (!xp) return null;
  const pct = Math.min(100, Math.round((xp.xp / xp.goal) * 100));

  return (
    <>
      <div
        className="fixed inset-x-0 top-[env(safe-area-inset-top)] z-40 h-1.5 bg-brand-soft"
        role="progressbar"
        aria-label={`XP de hoy: ${xp.xp} de ${xp.goal}`}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full transition-all duration-700 ${pct >= 100 ? "bg-ok" : "bg-brand"}`} style={{ width: `${pct}%` }} />
      </div>

      {toast && (
        <div key={toast.id} role="status" className="xp-toast pointer-events-none fixed top-[calc(env(safe-area-inset-top)+1rem)] left-1/2 z-50 flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-extrabold text-bg shadow-soft" onAnimationEnd={() => setToast(null)}>
          <Zap className="size-4 text-warn" aria-hidden="true" /> +{toast.gained} XP · {xp.xp}/{xp.goal}
        </div>
      )}

      {celebrate && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-6" role="dialog" aria-modal="true" aria-labelledby="meta-cumplida">
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
            {Array.from({ length: 40 }, (_, i) => (
              <span
                key={i}
                className="confetti-piece absolute top-0 block h-3 w-2 rounded-sm"
                style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 10) * 0.12}s` }}
              />
            ))}
          </div>
          <div className="animate-pop relative w-full max-w-sm space-y-3 rounded-3xl bg-card p-6 text-center shadow-soft">
            <PartyPopper className="mx-auto size-14 text-brand" aria-hidden="true" />
            <h2 id="meta-cumplida" className="text-2xl font-extrabold">¡Meta diaria cumplida!</h2>
            <p className="text-ink-2">
              Ganaste <strong>{xp.xp} XP</strong> hoy. Tu racha sigue viva. ¡Así se aprende!
            </p>
            <button type="button" autoFocus onClick={() => setCelebrate(false)} className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white shadow-brand">
              ¡Seguir practicando!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
