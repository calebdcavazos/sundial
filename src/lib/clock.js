// Seconds elapsed in the currently OPEN session row, or 0 if nothing is
// running. This is the only "live" number not yet reflected in a category's
// banked total (closed sessions), so it's what gets added on top of banked
// for goal math.
export function liveOpenSeconds(state) {
  if (state.timer !== "running") return 0;
  return Math.floor((Date.now() - state.sessionStartedAt) / 1000);
}

// What the big clock displays. While running, same as the live open
// seconds. While paused, the just-closed segment's length is already
// folded into banked, so this is a frozen, purely cosmetic echo of it —
// it must NOT be added into totals again.
export function displaySessionSeconds(state) {
  if (state.timer === "running") return liveOpenSeconds(state);
  if (state.timer === "paused") return state.sessionAccumulated;
  return 0;
}
