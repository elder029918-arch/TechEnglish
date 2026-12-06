import type { TurnFeedback, TurnRequest } from "@/lib/conversation/feedback";

/**
 * Coach falso y determinista para pruebas automáticas (AI_MOCK=1). No llama a ninguna API.
 * Detecta unos pocos errores típicos de hispanohablantes.
 */
const PATTERNS: { re: RegExp; fix: string; category: TurnFeedback["errors"][number]["category"]; explanation: string }[] = [
  { re: /\bhave problem\b/i, fix: "have a problem", category: "ARTICLES", explanation: "«Problem» es contable: necesita «a» delante." },
  { re: /\binformations\b/i, fix: "information", category: "VOCABULARY", explanation: "«Information» es incontable: no lleva -s." },
  { re: /\b(he|she|it) don't\b/i, fix: "$1 doesn't", category: "GRAMMAR", explanation: "Con he/she/it se usa «doesn't»." },
  { re: /\bi am agree\b/i, fix: "I agree", category: "GRAMMAR", explanation: "«Agree» es un verbo: no lleva «am»." },
  { re: /\bmake a reboot\b/i, fix: "restart", category: "VOCABULARY", explanation: "En inglés natural se dice «restart» (o «reboot») como verbo." },
];

export function mockEvaluate(req: TurnRequest): TurnFeedback {
  let corrected = req.utterance;
  const errors: TurnFeedback["errors"] = [];
  for (const p of PATTERNS) {
    const m = req.utterance.match(p.re);
    if (!m) continue;
    const fixed = m[0].replace(p.re, p.fix);
    errors.push({ category: p.category, original: m[0], correction: fixed, explanation: p.explanation });
    corrected = corrected.replace(p.re, p.fix);
  }
  const closing = /\b(goodbye|bye|have a (nice|great|good) day)\b/i.test(req.utterance);
  return {
    corrected,
    natural: corrected,
    errors,
    acceptable: errors.length === 0,
    scold: errors.length ? "¡Mal! Repítelo bien." : "",
    customer_reply: closing ? "Thank you so much. Bye!" : "Okay. What should I do now?",
    call_resolved: closing,
  };
}
