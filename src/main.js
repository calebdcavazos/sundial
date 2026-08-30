import "./styles/base.css";

import { store } from "./state/store.js";
import { initialState } from "./state/app-state.js";
import { computeDashboard, computeHistoryDerived } from "./state/derive.js";
import { liveOpenSeconds } from "./lib/clock.js";
import { buildCategoriesWithHistory, findOpenSession } from "./lib/aggregate.js";
import { supabase } from "./lib/supabaseClient.js";
import { fetchCategories, insertCategory, updateCategory } from "./lib/categoriesApi.js";
import { fetchRecentSessions, openSession, closeSession } from "./lib/sessionsApi.js";
import { mountAuthScreen } from "./screens/auth.js";
import { mountCategoryForm } from "./screens/category-form.js";
import { renderAppShell } from "./screens/app-shell.js";
import { updateTimerTick } from "./screens/timer.js";

store.init(initialState);

const appEl = document.getElementById("app");
let mode = null; // 'auth' | 'app'
let unmountAuth = null;
let unmountCategoryForm = null;
let appListenerAttached = false;

// Pulls categories + the last 14 days of sessions from Supabase and rebuilds
// local state around them. On the very first load after signing in, it also
// picks up a session that was left running (from a reload, another tab, or
// another device) so the timer doesn't silently keep running unseen.
async function refreshData({ adoptOpenSession = false } = {}) {
  const [categories, sessions] = await Promise.all([fetchCategories(), fetchRecentSessions()]);
  const withHistory = buildCategoriesWithHistory(categories, sessions);
  const state = store.getState();

  const patch = { categories: withHistory };

  if (!state.selectedCategoryId || !withHistory.some((c) => c.id === state.selectedCategoryId)) {
    patch.selectedCategoryId = withHistory.find((c) => !c.archived)?.id || null;
  }
  if (!state.historyCategoryId || !withHistory.some((c) => c.id === state.historyCategoryId)) {
    patch.historyCategoryId = withHistory.find((c) => !c.archived)?.id || null;
  }

  if (adoptOpenSession) {
    const open = findOpenSession(sessions);
    if (open) {
      patch.selectedCategoryId = open.category_id;
      patch.timer = "running";
      patch.sessionStartedAt = new Date(open.start_time).getTime();
      patch.openSessionId = open.id;
    }
  }

  store.setState(patch);
}

// Closes whatever's currently open (if running) so the elapsed time is
// captured, and clears local timer state either way. Shared by pause,
// finish-day, switching categories, archiving the active category, and
// signing out — anywhere the "current thing" needs to be wrapped up.
async function closeCurrentSession(state) {
  if (state.timer === "running" && state.openSessionId) {
    await closeSession(state.openSessionId, state.sessionStartedAt);
  }
  return { timer: "idle", sessionAccumulated: 0, sessionStartedAt: null, openSessionId: null };
}

function openCategoryForm(state, categoryId) {
  const category = categoryId ? state.categories.find((c) => c.id === categoryId) : null;

  unmountCategoryForm = mountCategoryForm(document.body, {
    category,
    onCancel: () => closeCategoryForm(),
    onSave: async (values) => {
      if (category) {
        await updateCategory(category.id, values);
        await refreshData();
      } else {
        const created = await insertCategory(values);
        await refreshData();
        store.setState({ selectedCategoryId: created.id, editingGoal: false });
      }
      closeCategoryForm();
    },
    onArchive: async () => {
      const current = store.getState();
      const patch = current.selectedCategoryId === category.id ? await closeCurrentSession(current) : {};
      await updateCategory(category.id, { archived: true });
      await refreshData();
      store.setState({ ...patch, editingGoal: false });
      closeCategoryForm();
    },
  });
}

function closeCategoryForm() {
  if (unmountCategoryForm) {
    unmountCategoryForm();
    unmountCategoryForm = null;
  }
}

async function handleAppClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const state = store.getState();

  switch (btn.dataset.action) {
    case "sign-out": {
      const patch = await closeCurrentSession(state);
      store.setState({ ...patch, screen: "auth" });
      supabase.auth.signOut();
      break;
    }
    case "go-timer":
      store.setState({ screen: "timer" });
      break;
    case "go-history":
      store.setState({ screen: "history" });
      break;
    case "select-category": {
      const nextId = btn.dataset.categoryId;
      if (nextId === state.selectedCategoryId) break;
      const patch = await closeCurrentSession(state);
      store.setState({ ...patch, selectedCategoryId: nextId, editingGoal: false });
      await refreshData();
      break;
    }
    case "select-history-category":
      store.setState({ historyCategoryId: btn.dataset.categoryId });
      break;
    case "add-category":
      openCategoryForm(state, null);
      break;
    case "edit-category":
      openCategoryForm(state, btn.dataset.categoryId);
      break;
    case "primary": {
      if (state.timer === "running") {
        const frozen = liveOpenSeconds(state);
        await closeSession(state.openSessionId, state.sessionStartedAt);
        store.setState({ timer: "paused", sessionAccumulated: frozen, sessionStartedAt: null, openSessionId: null });
        await refreshData();
      } else {
        const row = await openSession(state.selectedCategoryId);
        store.setState({ timer: "running", sessionStartedAt: new Date(row.start_time).getTime(), openSessionId: row.id });
      }
      break;
    }
    case "finish-day": {
      const patch = await closeCurrentSession(state);
      store.setState({ ...patch, screen: state.wide ? "timer" : "history" });
      break;
    }
    case "toggle-goal-edit":
      store.setState({ editingGoal: !state.editingGoal });
      break;
    case "goal-up":
    case "goal-down": {
      const delta = btn.dataset.action === "goal-up" ? 15 : -15;
      const cat = state.categories.find((c) => c.id === state.selectedCategoryId);
      const goalMin = Math.min(600, Math.max(30, cat.goalMin + delta));
      await updateCategory(cat.id, { goalMin });
      await refreshData();
      break;
    }
  }
}

function renderApp() {
  const state = store.getState();
  const dashboard = computeDashboard(state);
  const historyCategory = state.categories.find((c) => c.id === state.historyCategoryId);
  const historyDerived = historyCategory
    ? computeHistoryDerived(historyCategory, historyCategory.id === state.selectedCategoryId ? liveOpenSeconds(state) : 0)
    : null;

  appEl.innerHTML = renderAppShell(state, dashboard, historyDerived);
  if (!appListenerAttached) {
    appEl.addEventListener("click", handleAppClick);
    appListenerAttached = true;
  }
}

function handleStateChange(state, meta) {
  if (state.screen === "auth") {
    if (mode !== "auth") {
      mode = "auth";
      unmountAuth = mountAuthScreen(appEl, {
        onSuccess: (email) => store.setState({ screen: "timer", email }),
      });
    }
    return;
  }

  if (mode === "auth" && unmountAuth) {
    unmountAuth();
    unmountAuth = null;
  }
  mode = "app";

  if (meta.type === "tick") {
    const dashboard = computeDashboard(state);
    updateTimerTick(appEl, state, dashboard);
    return;
  }
  renderApp();
}

store.subscribe(handleStateChange);
handleStateChange(store.getState(), { type: "init" });

const wideQuery = window.matchMedia("(min-width: 900px)");
wideQuery.addEventListener("change", () => store.setState({ wide: wideQuery.matches }));

setInterval(() => {
  const state = store.getState();
  if (state.timer === "running") {
    store.setState({}, "tick");
  }
}, 1000);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && store.getState().screen !== "auth") {
    refreshData();
  }
});

let loadedForSession = null;
supabase.auth.onAuthStateChange((_event, session) => {
  const email = session?.user?.email || null;
  if (email) {
    if (store.getState().screen === "auth") store.setState({ screen: "timer", email });
    if (loadedForSession !== email) {
      loadedForSession = email;
      refreshData({ adoptOpenSession: true });
    }
  } else {
    loadedForSession = null;
    if (store.getState().screen !== "auth") store.setState({ screen: "auth" });
  }
});
