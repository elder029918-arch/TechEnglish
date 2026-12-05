import { requireProfile } from "@/lib/auth/user";
import { SettingsForm } from "./SettingsForm";

export default async function AjustesPage() {
  const p = await requireProfile();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Ajustes</h1>
      <SettingsForm
        initial={{ severity: p.severity, maxAttempts: p.maxAttempts, timeZone: p.timeZone, level: p.level, dailyGoalMinutes: p.dailyGoalMinutes }}
      />
    </div>
  );
}
