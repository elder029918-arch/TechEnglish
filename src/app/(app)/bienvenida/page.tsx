import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireProfile } from "@/lib/auth/user";
import { Onboarding } from "./Onboarding";

async function BienvenidaContent() {
  const profile = await requireProfile();
  // Quien ya tiene nivel no pasa por aquí (puede poner su edad en Perfil).
  if (profile.placedAt) redirect("/");
  return <Onboarding />;
}

export default function BienvenidaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BienvenidaContent />
    </Suspense>
  );
}
