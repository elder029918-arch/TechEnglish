import { Fragment } from "react";
import { wordDiff, type DiffToken } from "@/lib/text/diff";

type Seg = { kind: "same"; text: string } | { kind: "fix"; del: string; add: string };

/** Junta las palabras cambiadas seguidas en una sola marca: «don't» tachado y «doesn't» escrito encima. */
export function penSegments(tokens: DiffToken[]): Seg[] {
  const out: Seg[] = [];
  let del: string[] = [];
  let add: string[] = [];
  const flush = () => {
    if (del.length || add.length) out.push({ kind: "fix", del: del.join(" "), add: add.join(" ") });
    del = [];
    add = [];
  };
  for (const t of tokens) {
    if (t.type === "same") {
      flush();
      out.push({ kind: "same", text: t.text });
    } else if (t.type === "del") del.push(t.text);
    else add.push(t.text);
  }
  flush();
  return out;
}

/** ¿Es fiable marcar a bolígrafo? Si casi todo cambió, es mejor mostrar la frase corregida aparte. */
export function penReliable(tokens: DiffToken[]): boolean {
  const same = tokens.filter((t) => t.type === "same").length;
  const changed = tokens.length - same;
  if (changed === 0) return true;
  return same >= 1 && same * 2 >= changed;
}

/**
 * La frase del estudiante corregida con bolígrafo rojo: palabra mala tachada en diagonal y la buena
 * escrita a mano encima. Si el cambio es demasiado grande, se tacha lo distinto y se escribe la frase
 * corregida debajo.
 */
export function RedPenText({ said, corrected, className = "" }: { said: string; corrected: string; className?: string }) {
  const tokens = wordDiff(said, corrected || said);
  if (!penReliable(tokens)) {
    return (
      <span className={`block ${className}`}>
        <span className="block leading-[1.9]">
          {tokens
            .filter((t) => t.type !== "add")
            .map((t, i) =>
              t.type === "del" ? (
                <Fragment key={i}>
                  <del className="pen-strike no-underline">
                    <span className="sr-only">(quita) </span>
                    {t.text}
                  </del>{" "}
                </Fragment>
              ) : (
                <span key={i}>{t.text} </span>
              ),
            )}
        </span>
        <span className="mt-1 block font-bold">
          <span className="hand font-bold">Se dice así: </span>
          {corrected}
        </span>
      </span>
    );
  }
  return (
    <span className={`block leading-[2.35] ${className}`}>
      {penSegments(tokens).map((g, i) =>
        g.kind === "same" ? (
          <span key={i}>{g.text} </span>
        ) : g.del ? (
          <Fragment key={i}>
          <span className="relative inline-block">
            <del className="pen-strike no-underline">
              <span className="sr-only">(quita) </span>
              {g.del}
            </del>
            {g.add && (
              <ins className="pen-fix no-underline">
                <span className="sr-only">(añade) </span>
                {g.add}
              </ins>
            )}
          </span>{" "}
          </Fragment>
        ) : (
          <span key={i} className="relative mr-2 inline-block h-[1.15em] w-3 align-text-bottom">
            <ins className="pen-fix no-underline">
              <span className="sr-only">(añade) </span>
              {g.add}
            </ins>
            <span aria-hidden="true" className="absolute inset-x-0 -bottom-[0.55em] text-center text-sm leading-none font-bold text-pen">
              ^
            </span>
          </span>
        ),
      )}
    </span>
  );
}

/** Hoja blanca con la corrección a bolígrafo (el espacio de arriba es para lo escrito a mano). */
export function RedPenSheet({ said, corrected }: { said: string; corrected: string }) {
  return (
    <div className="sheet px-4 pt-7 pb-3 text-[20px]" lang="en">
      <RedPenText said={said} corrected={corrected} />
    </div>
  );
}
