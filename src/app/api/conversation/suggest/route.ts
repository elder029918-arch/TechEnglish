import { NextResponse } from "next/server";
import { apiProfile } from "@/lib/auth/apiUser";
import { aiErrorMessage, generateStructured, isMockAi } from "@/lib/ai";
import { scenarioById } from "@/lib/conversation/scenarios";
import { buildSuggestPrompt, mockSuggestions, suggestRequestSchema, suggestSchema } from "@/lib/conversation/suggest";
import { findScenario } from "@/lib/generated/store";

/** «¿Qué digo?»: ideas de respuesta según la conversación, con su traducción. */
export async function POST(request: Request) {
  const profile = await apiProfile();
  if (!profile) return NextResponse.json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." }, { status: 401 });
  const parsed = suggestRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  const scenario = await findScenario(profile.id, parsed.data.scenarioId, scenarioById);
  if (!scenario) return NextResponse.json({ error: "Esa conversación no existe." }, { status: 404 });
  try {
    if (isMockAi()) return NextResponse.json(mockSuggestions());
    const { system, user } = buildSuggestPrompt(scenario, profile.level, profile.easyMode, parsed.data.history);
    const out = await generateStructured({ system, user, schema: suggestSchema, maxTokens: 700 });
    return NextResponse.json({ translation: out.translation.trim(), suggestions: out.suggestions.slice(0, 3) });
  } catch (error) {
    console.error("conversation/suggest", error);
    return NextResponse.json({ error: aiErrorMessage(error) }, { status: 502 });
  }
}
