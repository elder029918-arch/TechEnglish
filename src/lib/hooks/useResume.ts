"use client";

import { useEffect, useRef } from "react";

const PREFIX = "tec:progreso:";
/** Un avance guardado hace más de un día ya no se retoma. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function loadProgress<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw) as { at: number; data: T };
    if (Date.now() - at > MAX_AGE_MS) {
      localStorage.removeItem(PREFIX + key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function clearProgress(key: string) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Sin almacenamiento: no pasa nada.
  }
}

/**
 * Guarda el avance de una prueba en el teléfono para que, si la app se recarga
 * (p. ej. por una actualización), se pueda seguir donde ibas.
 * `restore` se llama una vez al abrir si hay avance guardado; `data` null = no guardar.
 */
export function useResume<T>(key: string, data: T | null, restore: (saved: T) => void) {
  const restored = useRef(false);
  const restoreRef = useRef(restore);
  useEffect(() => {
    restoreRef.current = restore;
  });
  useEffect(() => {
    const t = setTimeout(() => {
      const saved = loadProgress<T>(key);
      if (saved) restoreRef.current(saved);
      restored.current = true;
    }, 0);
    return () => clearTimeout(t);
  }, [key]);
  useEffect(() => {
    if (!restored.current || data === null) return;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify({ at: Date.now(), data }));
    } catch {
      // Sin espacio o modo privado: no se guarda.
    }
  }, [key, data]);
}
