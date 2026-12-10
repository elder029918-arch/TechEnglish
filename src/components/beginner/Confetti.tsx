const COLORS = ["#ffcc00", "#3ccf8e", "#ff6b6b", "#14213d", "#ffffff", "#ffcc00"];

/** Un poco de confeti (se oculta con `prefers-reduced-motion`). */
export function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} className="confetti-piece absolute top-0 block h-3 w-2 rounded-sm" style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 10) * 0.1}s` }} />
      ))}
    </div>
  );
}
