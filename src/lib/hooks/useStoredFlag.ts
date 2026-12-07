"use client";
import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

/** Preferencia booleana guardada en este dispositivo (localStorage). */
export function useStoredFlag(key: string, defaultValue: boolean): [boolean, (v: boolean) => void] {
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
    () => {
      const raw = window.localStorage.getItem(key);
      return raw === null ? defaultValue : raw === "1";
    },
    () => defaultValue,
  );
  const set = useCallback(
    (v: boolean) => {
      window.localStorage.setItem(key, v ? "1" : "0");
      listeners.forEach((l) => l());
    },
    [key],
  );
  return [value, set];
}
