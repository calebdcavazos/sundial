import { formatClock, formatHM, weekdayLabel, dateLabel } from "../lib/format.js";
import { liveOpenSeconds, displaySessionSeconds } from "../lib/clock.js";

export function computeCategoryProgress(category, liveSession = 0) {
  const goalSec = category.goalMin * 60;
  const total = category.banked + liveSession;
  const pct = total / goalSec;
  const hit = pct >= 1;
  return {
    total,
    pct,
    hit,
    goalSec,
    goalLabel: formatHM(goalSec),
    progressLabel: `${formatHM(total)} of ${formatHM(goalSec)} today`,
  };
}

export function computeHeroDerived(category, state) {
  const progress = computeCategoryProgress(category, liveOpenSeconds(state));
  const { hit } = progress;

  const encouragement =
    state.timer === "running"
      ? "You're in it. Step away whenever you need to."
      : state.timer === "paused"
        ? "Paused is fine. Come back when you're ready."
        : hit
          ? "Goal met today. Anything more is a bonus."
          : progress.total > 0
            ? "Picking back up counts just as much as starting."
            : "Start whenever you're ready. No streak to protect.";

  return {
    ...progress,
    encouragement,
    stateLabel: state.timer === "running" ? "Focusing" : state.timer === "paused" ? "Paused" : hit ? "Goal met" : "Ready",
    stateColor: state.timer === "running" ? "#7A5A22" : hit ? "#2A5F82" : "#6F675A",
    sessionClock: formatClock(displaySessionSeconds(state)),
    primaryLabel: state.timer === "idle" ? "Start" : state.timer === "running" ? "Pause" : "Resume",
  };
}

export function computeHistoryDerived(category, liveSession = 0) {
  const goalH = category.goalMin / 60;
  const progress = computeCategoryProgress(category, liveSession);
  const total = progress.total;

  const hoursForDay = (d, i) => (i === 0 ? total / 3600 : d.hours);
  const maxH = Math.max(4.5, ...category.days.map((d, i) => hoursForDay(d, i)));

  const chart = category.days
    .slice()
    .reverse()
    .map((d, ri) => {
      const i = category.days.length - 1 - ri;
      const hours = hoursForDay(d, i);
      return {
        tick: weekdayLabel(i).slice(0, 1),
        heightPct: Math.round((hours / maxH) * 100),
        color: hours >= goalH ? "#2F6E96" : hours === 0 ? "#E2D6C1" : "#D08A64",
      };
    });

  const days = category.days.map((d, i) => {
    const hours = hoursForDay(d, i);
    const ratio = hours / goalH;
    const note =
      hours === 0
        ? "Rest day"
        : ratio >= 1
          ? "Goal reached"
          : ratio >= 0.8
            ? "Close to goal"
            : "Short day — other things needed you";
    return {
      label: i === 0 ? "Today" : i === 1 ? "Yesterday" : `${weekdayLabel(i)} ${dateLabel(i)}`,
      note,
      total: hours === 0 ? "—" : formatHM(Math.round(hours * 3600)),
      dot: hours >= goalH ? "#2F6E96" : hours === 0 ? "#DFD3BE" : "#D08A64",
    };
  });

  const hitCount = category.days.filter((d, i) => hoursForDay(d, i) >= goalH).length;
  const totalFocusedSec = Math.round(
    category.days.reduce((acc, d, i) => acc + hoursForDay(d, i), 0) * 3600,
  );

  return {
    chart,
    days,
    historySummary: `${hitCount} of ${category.days.length} days at goal · ${formatHM(totalFocusedSec)} focused`,
  };
}

export function computeDashboard(state) {
  const activeCategories = state.categories.filter((c) => !c.archived);
  const selected = state.categories.find((c) => c.id === state.selectedCategoryId) || activeCategories[0];
  const liveSession = liveOpenSeconds(state);

  const categoryChips = activeCategories.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    isSelected: selected ? c.id === selected.id : false,
    ...computeCategoryProgress(c, c.id === state.selectedCategoryId ? liveSession : 0),
  }));

  return {
    activeCategories,
    selected,
    categoryChips,
    hero: selected ? computeHeroDerived(selected, state) : null,
  };
}
