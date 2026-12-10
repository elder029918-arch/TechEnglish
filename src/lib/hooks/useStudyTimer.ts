"use client";
import { useEffect, useRef } from "react";

type Module = "CONVERSATION" | "LISTENING" | "WRITING" | "READING" | "VOCABULARY" | "PRONUNCIATION" | "INTERVIEW" | "EXAM" | "REVIEW" | "CHALLENGE" | "LESSON";

/**
 * Cuenta el tiempo activo en un módulo (solo con la pestaña visible) y lo registra al salir
 * de la página o al cerrar/ocultar la app. Mínimo 30 s para registrar.
 */
export function useStudyTimer(module: Module) {
  const state = useRef({ startedAt: 0, activeMs: 0, since: 0, sent: false });

  useEffect(() => {
    const s = state.current;
    s.startedAt = Date.now();
    s.since = document.visibilityState === "visible" ? Date.now() : 0;
    s.activeMs = 0;
    s.sent = false;

    const pause = () => {
      if (s.since) s.activeMs += Date.now() - s.since;
      s.since = 0;
    };
    const send = () => {
      pause();
      if (s.sent || s.activeMs < 30_000) return;
      s.sent = true;
      const body = JSON.stringify({ module, startedAt: s.startedAt, activeMs: s.activeMs });
      if (!navigator.sendBeacon?.("/api/study", new Blob([body], { type: "text/plain" }))) {
        void fetch("/api/study", { method: "POST", body, keepalive: true });
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        // Volvió a la app: nueva sesión si la anterior ya se registró.
        if (s.sent) {
          s.startedAt = Date.now();
          s.activeMs = 0;
          s.sent = false;
        }
        s.since = Date.now();
      } else {
        send();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", send);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", send);
      send();
    };
  }, [module]);
}
