import { createContext, useCallback, useContext, useMemo, useState } from "react";

// Small, closable guidance. Per-device preference only: nothing is stored in projects.
//   off       — the person said "don't show tips again"
//   track     — "general" | "food_forest" | "water"  (which guidance they want)
//   seen      — ids of tips they closed
//   welcomed  — first-run welcome has been shown
const KEY = "eden.tips.v1";
export const TRACKS = ["general", "food_forest", "water"];

function load() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "{}");
    return { off: !!raw.off, track: TRACKS.includes(raw.track) ? raw.track : null, seen: Array.isArray(raw.seen) ? raw.seen : [], welcomed: !!raw.welcomed };
  } catch {
    // Storage blocked (private mode, policy): the answer could not be remembered, so the welcome would return on every
    // page. Skip it; tips still show and can be closed for this visit.
    return { off: false, track: null, seen: [], welcomed: true };
  }
}
function persist(s) { try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable: preference lasts for this visit */ } }

const Ctx = createContext(null);

export function TipsProvider({ children, initial }) {
  const [state, setState] = useState(() => initial || load());
  const update = useCallback((fn) => setState(prev => { const next = fn(prev); persist(next); return next; }), []);
  const value = useMemo(() => ({
    ...state,
    enabled: !state.off,
    isSeen: (id) => state.seen.includes(id),
    dismiss: (id) => update(s => (s.seen.includes(id) ? s : { ...s, seen: [...s.seen, id] })),
    turnOff: () => update(s => ({ ...s, off: true, welcomed: true })),
    turnOn: () => update(s => ({ ...s, off: false })),
    setTrack: (track) => update(s => ({ ...s, track: TRACKS.includes(track) ? track : "general", welcomed: true })),
    markWelcomed: () => update(s => ({ ...s, welcomed: true })),
    reset: () => update(s => ({ ...s, off: false, seen: [], welcomed: false })),
  }), [state, update]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const FALLBACK = { off: true, enabled: false, track: "general", seen: [], welcomed: true, isSeen: () => true, dismiss() {}, turnOff() {}, turnOn() {}, setTrack() {}, markWelcomed() {}, reset() {} };
export const useTips = () => useContext(Ctx) || FALLBACK;
