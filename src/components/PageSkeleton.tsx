/** Esqueleto mientras llegan los datos del usuario (cada página lo usa en su propio Suspense). */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Cargando" className="space-y-4">
      <div className="h-8 w-40 animate-pulse rounded-xl bg-card" />
      <div className="h-40 animate-pulse rounded-3xl bg-card" />
      <div className="h-24 animate-pulse rounded-3xl bg-card" />
    </div>
  );
}
