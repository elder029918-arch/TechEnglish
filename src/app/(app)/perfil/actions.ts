"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { prisma } from "@/lib/db";
import { parseSettings, type Settings } from "@/lib/settings/schema";

export interface SettingsState {
  ok?: boolean;
  errors?: Partial<Record<keyof Settings, string>>;
}

export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireUser();
  const parsed = parseSettings(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.errors };
  await prisma.profile.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath("/", "layout");
  return { ok: true };
}
