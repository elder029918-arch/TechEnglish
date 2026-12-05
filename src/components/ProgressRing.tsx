interface Props {
  /** 0–100 */
  percent: number;
  size?: number;
  stroke?: number;
  label: string;
  /** Colores del trazo y del fondo (CSS). */
  color?: string;
  track?: string;
  children?: React.ReactNode;
}

/** Anillo de progreso SVG accesible; se llena con una animación al aparecer. */
export function ProgressRing({ percent, size = 96, stroke = 10, label, color = "var(--brand)", track = "var(--edge)", children }: Props) {
  const p = Math.max(0, Math.min(100, percent));
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <div role="img" aria-label={label} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          className="ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p / 100)}
          style={{ "--ring-len": `${len}px` } as React.CSSProperties}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-tight">{children}</div>
    </div>
  );
}
