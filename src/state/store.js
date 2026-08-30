let state = {};
const listeners = new Set();

export const store = {
  init(initial) {
    state = initial;
  },
  getState() {
    return state;
  },
  setState(patch, type = "update") {
    state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
    listeners.forEach((fn) => fn(state, { type }));
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
