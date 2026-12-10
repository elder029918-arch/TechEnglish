/**
 * Generadores de ruido para el sonido de concentración (sin archivos de audio: todo se calcula).
 * Funciones puras para poder probarlas; el motor de audio está en `engine.ts`.
 */
export type Rand = () => number;

export function whiteNoise(n: number, rand: Rand = Math.random): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = rand() * 2 - 1;
  return out;
}

/** Ruido marrón: grave y profundo, como un río lejano o el motor de un avión. */
export function brownNoise(n: number, rand: Rand = Math.random): Float32Array {
  const out = new Float32Array(n);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const w = rand() * 2 - 1;
    last = (last + 0.02 * w) / 1.02;
    out[i] = last * 3.5;
  }
  return out;
}

/** Ruido rosa: más suave que el blanco, parecido a una cascada o al viento (filtro de Paul Kellet). */
export function pinkNoise(n: number, rand: Rand = Math.random): Float32Array {
  const out = new Float32Array(n);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n; i++) {
    const w = rand() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return out;
}

/**
 * Hace que el trozo se pueda repetir en bucle sin «clic»: mezcla el final con el principio.
 * Devuelve `fade` muestras menos que la entrada.
 */
export function seamlessLoop(data: Float32Array, fade: number): Float32Array {
  const f = Math.max(1, Math.min(fade, Math.floor(data.length / 2)));
  const len = data.length - f;
  const out = data.slice(0, len);
  for (let i = 0; i < f; i++) {
    const t = i / f;
    out[i] = data[i] * t + data[len + i] * (1 - t);
  }
  return out;
}

/** Escala para que el pico quede en `peak` (evita que unos sonidos suenen mucho más fuerte que otros). */
export function normalize(data: Float32Array, peak = 0.9): Float32Array {
  let max = 0;
  for (let i = 0; i < data.length; i++) max = Math.max(max, Math.abs(data[i]));
  if (max === 0) return data;
  const k = peak / max;
  for (let i = 0; i < data.length; i++) data[i] *= k;
  return data;
}

/** Volumen del control (0–1) a ganancia real: curva suave para que el deslizador se sienta parejo. */
export function volumeToGain(v: number): number {
  const x = Math.min(1, Math.max(0, v));
  return Math.round(x * x * 0.6 * 1000) / 1000;
}

/** Cuánto suena el fondo según lo que pasa: nada al escuchar el micrófono, bajito mientras habla la app. */
export function duckLevel(a: { listening: boolean; speaking: boolean }): number {
  if (a.listening) return 0;
  if (a.speaking) return 0.2;
  return 1;
}
