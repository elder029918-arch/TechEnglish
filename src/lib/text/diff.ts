/** Comparación palabra por palabra (LCS). La usan Llamadas y Pronunciación. */
export type DiffToken = { type: "same" | "add" | "del"; text: string };

export function tokenize(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/** Minúsculas, apóstrofo recto y sin puntuación alrededor. */
export function normalizeWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");
}

/**
 * Diferencias entre lo que dijo el estudiante (`said`) y el texto esperado (`expected`).
 * `same`/`add` usan la palabra del texto esperado; `del` la del estudiante.
 */
export function wordDiff(said: string, expected: string): DiffToken[] {
  const a = tokenize(said);
  const b = tokenize(expected);
  const na = a.map(normalizeWord);
  const nb = b.map(normalizeWord);
  // lcs[i][j] = longitud LCS de a[i..] y b[j..]
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = na[i] === nb[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const out: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (na[i] === nb[j]) {
      out.push({ type: "same", text: b[j] });
      i++;
      j++;
    } else if (lcs[i][j + 1] >= lcs[i + 1][j]) {
      out.push({ type: "add", text: b[j++] });
    } else {
      out.push({ type: "del", text: a[i++] });
    }
  }
  while (i < a.length) out.push({ type: "del", text: a[i++] });
  while (j < b.length) out.push({ type: "add", text: b[j++] });
  return out;
}
