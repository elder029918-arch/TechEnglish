import { minutesByDay, sumMinutesSince, type SessionLike } from "./minutes";
import { addDays, computeStreak, localDayKey } from "./streak";

export interface StudySummary {
  todayMinutes: number;
  weekMinutes: number;
  streak: number;
  goalPercent: number;
  last7Days: { day: string; minutes: number }[];
}

export function summarizeStudy(
  sessions: SessionLike[],
  opts: { timeZone: string; dailyGoalMinutes: number; now?: Date },
): StudySummary {
  const today = localDayKey(opts.now ?? new Date(), opts.timeZone);
  const byDay = minutesByDay(sessions, opts.timeZone);
  const todayMinutes = byDay[today] ?? 0;
  const weekStart = addDays(today, -6);
  const goal = Math.max(1, opts.dailyGoalMinutes);
  return {
    todayMinutes,
    weekMinutes: sumMinutesSince(byDay, weekStart),
    streak: computeStreak(Object.keys(byDay), today),
    goalPercent: Math.min(100, Math.round((todayMinutes / goal) * 100)),
    last7Days: Array.from({ length: 7 }, (_, i) => {
      const day = addDays(weekStart, i);
      return { day, minutes: byDay[day] ?? 0 };
    }),
  };
}
