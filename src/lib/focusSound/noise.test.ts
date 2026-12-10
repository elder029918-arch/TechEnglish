import { describe, expect, it } from "vitest";
import { brownNoise, duckLevel, normalize, pinkNoise, seamlessLoop, volumeToGain, whiteNoise } from "./noise";
import { onSpeechActivity, speechActivity, trackSpeech } from "@/lib/speech/activity";

/** Generador repetible para que las pruebas no dependan del azar. */
function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function rms(a: Float32Array) {
  let sum = 0;
  for (const x of a) sum += x * x;
  return Math.sqrt(sum / a.length);
}

describe("generadores de ruido", () => {
  it("quedan dentro de [-1, 1] tras normalizar y no son silencio", () => {
    for (const make of [whiteNoise, brownNoise, pinkNoise]) {
      const a = normalize(make(48_000, seeded()));
      expect(Math.max(...a.map(Math.abs))).toBeCloseTo(0.9, 5);
      expect(rms(a)).toBeGreaterThan(0.05);
    }
  });

  it("el ruido marrón es más grave que el blanco (cambia menos de una muestra a otra)", () => {
    const step = (a: Float32Array) => {
      let d = 0;
      for (let i = 1; i < a.length; i++) d += Math.abs(a[i] - a[i - 1]);
      return d / a.length;
    };
    const brown = normalize(brownNoise(48_000, seeded()));
    const white = normalize(whiteNoise(48_000, seeded()));
    expect(step(brown)).toBeLessThan(step(white) / 5);
  });

  it("el bucle no tiene salto entre el final y el principio", () => {
    const data = brownNoise(10_000, seeded(3));
    const loop = seamlessLoop(data, 1_000);
    expect(loop.length).toBe(9_000);
    // Al volver al inicio se continúa justo donde quedó el trozo original.
    expect(loop[0]).toBeCloseTo(data[9_000], 6);
    expect(Math.abs(loop[0] - loop[loop.length - 1])).toBeLessThan(0.05);
  });
});

describe("volumen y apartarse de la voz", () => {
  it("el control de volumen sube de forma suave y con tope", () => {
    expect(volumeToGain(0)).toBe(0);
    expect(volumeToGain(0.5)).toBeCloseTo(0.15, 3);
    expect(volumeToGain(1)).toBe(0.6);
    expect(volumeToGain(5)).toBe(0.6);
  });

  it("calla con el micrófono y baja cuando habla la app", () => {
    expect(duckLevel({ listening: true, speaking: true })).toBe(0);
    expect(duckLevel({ listening: false, speaking: true })).toBe(0.2);
    expect(duckLevel({ listening: false, speaking: false })).toBe(1);
  });

  it("avisa cuándo empieza y termina de escuchar, aunque falle", async () => {
    const seen: boolean[] = [];
    const off = onSpeechActivity((a) => seen.push(a.listening));
    let done!: () => void;
    const ok = trackSpeech("listen", new Promise<void>((r) => (done = r)));
    expect(speechActivity().listening).toBe(true);
    done();
    await ok;
    expect(speechActivity().listening).toBe(false);
    await expect(trackSpeech("listen", Promise.reject(new Error("mic")))).rejects.toThrow("mic");
    expect(speechActivity().listening).toBe(false);
    off();
    expect(seen).toEqual([true, false, true, false]);
  });
});
