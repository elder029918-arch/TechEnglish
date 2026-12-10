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
const XP_ROUTES = /\/api\/(conversation|listening|reading|writing|pronunciation|interview|vocab\/review|errors|challenge|exam|principiante\/leccion)/;
const COLORS = ["#ffcc00", "#3ccf8e", "#ff6b6b", "#14213d", "#ffffff", "#ffcc00"];

/**
 * Aviso «+10 XP · 50/240» con cada acierto (progreso hacia la meta) y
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

  return (
    <>
      {toast && (
        <div key={toast.id} role="status" className="xp-toast font-display pointer-events-none fixed top-[calc(env(safe-area-inset-top)+1rem)] left-1/2 z-50 flex items-center gap-1.5 rounded-[4px_12px_5px_11px] border-2 border-yellow bg-bar px-4 py-2 text-xl leading-none font-black text-on-bar" onAnimationEnd={() => setToast(null)}>
          <Zap className="size-4 text-yellow" aria-hidden="true" /> +{toast.gained} XP · {xp.xp}/{xp.goal}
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
          <div className="animate-pop sheet relative w-full max-w-sm space-y-3 p-6 text-center">
            <PartyPopper className="mx-auto size-14 text-pitch" aria-hidden="true" />
            <h2 id="meta-cumplida" className="display-title text-4xl">¡Meta diaria cumplida!</h2>
            <p className="text-ink-2">
              Ganaste <strong>{xp.xp} XP</strong> hoy. Tu racha sigue viva. ¡Así se aprende!
            </p>
            <button type="button" autoFocus onClick={() => setCelebrate(false)} className="btn-primary w-full">
              ¡Seguir practicando!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
