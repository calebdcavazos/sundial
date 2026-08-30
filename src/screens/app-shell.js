import "../styles/app-shell.css";
import { sundialMark } from "../components/sundial-mark.js";
import { renderTimerSection } from "./timer.js";
import { renderHistorySection } from "./history.js";

export function renderAppShell(state, dashboard, historyDerived) {
  const showTimer = state.screen === "timer" || state.wide;
  const showHistory = state.screen === "history" || state.wide;
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const initial = (state.email.trim()[0] || "F").toUpperCase();

  return `
    <div class="app-shell" style="max-width:${state.wide ? "980px" : "480px"};">
      <header class="app-header">
        <div class="header-brand-row">
          ${sundialMark({ variant: "header" })}
          <span class="wordmark-sm">Sundial</span>
        </div>
        <div class="header-right">
          <span class="today-label">${todayLabel}</span>
          <button class="avatar-btn" data-action="sign-out">${initial}</button>
        </div>
      </header>

      <main class="app-main" style="flex-direction:${state.wide ? "row" : "column"};">
        ${showTimer ? renderTimerSection(state, dashboard) : ""}
        ${showHistory ? renderHistorySection(state, state.categories, historyDerived) : ""}
      </main>

      <nav class="bottom-nav">
        <button class="nav-btn ${state.screen === "timer" ? "active" : ""}" data-action="go-timer">Timer</button>
        <button class="nav-btn ${state.screen === "history" ? "active" : ""}" data-action="go-history">History</button>
      </nav>
    </div>
  `;
}
