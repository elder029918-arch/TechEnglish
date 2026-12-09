/** Esqueleto mientras llegan los datos del usuario (cada página lo usa en su propio Suspense). */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Cargando" className="space-y-4">
      <div className="h-9 w-44 animate-pulse rounded-hand-sm border-2 border-dashed border-rule bg-card/70" />
      <div className="h-36 animate-pulse rounded-[6px] bg-bar/80" />
      <div className="space-y-2">
        <div className="h-10 animate-pulse border-b-2 border-dashed border-rule bg-card/60" />
        <div className="h-10 animate-pulse border-b-2 border-dashed border-rule bg-card/60" />
        <div className="h-10 animate-pulse border-b-2 border-dashed border-rule bg-card/60" />
      </div>
    </div>
  );
}
