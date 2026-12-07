"use client";
import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

/** Preferencia de texto guardada en este dispositivo (localStorage). */
export function useStoredValue(key: string, defaultValue: string): [string, (v: string) => void] {
  const subscribe = useCallback((cb: () => void) => {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  }, []);
  const value = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key) ?? defaultValue,
    () => defaultValue,
  );
  const set = useCallback(
    (v: string) => {
      window.localStorage.setItem(key, v);
      listeners.forEach((l) => l());
    },
    [key],
  );
  return [value, set];
}

/** Preferencia booleana guardada en este dispositivo (localStorage). */
export function useStoredFlag(key: string, defaultValue: boolean): [boolean, (v: boolean) => void] {
  const [raw, setRaw] = useStoredValue(key, defaultValue ? "1" : "0");
  const set = useCallback((v: boolean) => setRaw(v ? "1" : "0"), [setRaw]);
  return [raw === "1", set];
}
