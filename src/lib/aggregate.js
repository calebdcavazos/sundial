import { last14DayKeys } from "./day.js";

// Folds raw category rows + the last 14 days of session rows into the shape
// the render layer already expects: each category gets `banked` (today's
// CLOSED sessions only — the live open one is tracked separately in local
// timer state) and a 14-entry `days` array, index 0 = today.
export function buildCategoriesWithHistory(categories, sessions) {
  const dayKeys = last14DayKeys();

  return categories.map((category) => {
    const ownSessions = sessions.filter((s) => s.category_id === category.id && s.duration_seconds != null);

    const days = dayKeys.map((key) => {
      const seconds = ownSessions.filter((s) => s.date === key).reduce((sum, s) => sum + s.duration_seconds, 0);
      return { hours: seconds / 3600 };
    });

    return {
      ...category,
      banked: Math.round(days[0].hours * 3600),
      days,
    };
  });
}

// The most recently started session with no end_time yet, if any — used to
// resume tracking a session that was left running across a reload, a
// different tab, or another device entirely.
export function findOpenSession(sessions) {
  const open = sessions.filter((s) => s.end_time == null);
  if (open.length === 0) return null;
  return open.reduce((latest, s) => (new Date(s.start_time) > new Date(latest.start_time) ? s : latest));
}
