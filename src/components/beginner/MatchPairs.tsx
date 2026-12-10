"use client";

import { useMemo, useState } from "react";
import type { Exercise } from "@/lib/beginner/curriculum/types";

type Ex = Extract<Exercise, { type: "match_pairs" }>;

/** Orden fijo (no aleatorio) de la columna derecha, según el id del ejercicio. */
function shuffled(n: number, seed: string): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
  for (let k = 0; k < 20; k++) {
    for (let i = n - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.some((v, i) => v !== i)) break;
  }
  return order;
}

/** Une cuatro parejas con botones: toca una palabra en inglés y luego su pareja. */
export function MatchPairs({ ex, onChange, locked }: { ex: Ex; onChange: (pairs: [string, string][] | null) => void; locked: boolean }) {
  const right = useMemo(() => shuffled(ex.pairs.length, ex.id), [ex.id, ex.pairs.length]);
  const [selected, setSelected] = useState<number | null>(null);
  /** left index → right index */
  const [links, setLinks] = useState<Record<number, number>>({});

  function emit(next: Record<number, number>) {
    setLinks(next);
    const entries = Object.entries(next);
    onChange(entries.length === ex.pairs.length ? entries.map(([l, r]) => [ex.pairs[Number(l)][0], ex.pairs[r][1]] as [string, string]) : null);
  }

  const numberOfLeft = (l: number) => Object.keys(links).map(Number).sort((a, b) => a - b).indexOf(l) + 1;
  const leftOfRight = (r: number) => Object.entries(links).find(([, rr]) => rr === r)?.[0];

  function pickLeft(l: number) {
    if (locked) return;
    if (l in links) {
      const next = { ...links };
      delete next[l];
      emit(next);
      setSelected(null);
    } else setSelected(l === selected ? null : l);
  }
  function pickRight(r: number) {
    if (locked) return;
    const owner = leftOfRight(r);
    if (owner !== undefined && selected === null) {
      const next = { ...links };
      delete next[Number(owner)];
      emit(next);
      return;
    }
    if (selected === null) return;
    const next = { ...links };
    if (owner !== undefined) delete next[Number(owner)];
    next[selected] = r;
    setSelected(null);
    emit(next);
  }

  const base = "flex min-h-14 w-full items-center justify-between gap-2 rounded-hand-sm border-2 px-3 py-2 text-left text-lg font-bold";
  return (
    <div className="space-y-4">
      <p className="hand text-[22px]">Une las parejas.</p>
      <p className="text-ink-2">Toca una palabra en inglés y luego su significado. Toca una pareja para deshacerla.</p>
      <div className="grid grid-cols-2 gap-3">
        <ul className="space-y-2" aria-label="En inglés" lang="en">
          {ex.pairs.map(([en], l) => {
            const n = l in links ? numberOfLeft(l) : 0;
            return (
              <li key={en}>
                <button type="button" onClick={() => pickLeft(l)} aria-pressed={selected === l || n > 0} disabled={locked} className={`${base} ${selected === l ? "border-line bg-warn-soft" : n ? "border-line bg-brand-soft" : "border-dashed border-rule"}`}>
                  <span>{en}</span>
                  {n > 0 && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-sm text-on-ink" aria-label={`pareja ${n}`}>{n}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="space-y-2" aria-label="Significados">
          {right.map((r) => {
            const owner = leftOfRight(r);
            const n = owner !== undefined ? numberOfLeft(Number(owner)) : 0;
            return (
              <li key={ex.pairs[r][1]}>
                <button type="button" onClick={() => pickRight(r)} disabled={locked} className={`${base} ${n ? "border-line bg-brand-soft" : "border-dashed border-rule"}`}>
                  <span>{ex.pairs[r][1]}</span>
                  {n > 0 && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-sm text-on-ink" aria-label={`pareja ${n}`}>{n}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
