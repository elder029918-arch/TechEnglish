import { NextResponse } from "next/server";
import { apiProfile } from "@/lib/auth/apiUser";
import { getTodayXp } from "@/lib/progress/todayXp";

/** XP de hoy, para la barra de progreso que se llena con cada ejercicio. */
export async function GET() {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Sin sesión." }, { status: 401 });
  return NextResponse.json(await getTodayXp(profile), { headers: { "Cache-Control": "no-store" } });
}
