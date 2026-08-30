export const initialState = {
  screen: "auth", // 'auth' | 'timer' | 'history'
  timer: "idle", // 'idle' | 'running' | 'paused' — applies to selectedCategoryId
  sessionAccumulated: 0, // frozen display seconds while paused (cosmetic only)
  sessionStartedAt: null, // start_time (ms) of the currently open session row, while running
  openSessionId: null, // id of the currently open sessions row, while running
  editingGoal: false,
  email: "",
  wide: typeof window !== "undefined" ? window.matchMedia("(min-width: 900px)").matches : false,

  selectedCategoryId: null, // category shown in the Timer hero
  historyCategoryId: null, // category shown on the History screen

  categories: [], // populated from Supabase after login
};

export const CATEGORY_COLORS = ["#2C4E68", "#B5573A", "#DDA02F", "#7A5A22", "#6B8E6B", "#8A6FAE"];
