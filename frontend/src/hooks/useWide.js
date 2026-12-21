import { useEffect, useState } from "react";

/** True on screens at least `minPx` wide (the studio's two-column layout). Follows window resizes. */
export function useWide(minPx = 1024) {
  const query = `(min-width: ${minPx}px)`;
  const get = () => { try { return window.matchMedia(query).matches; } catch { return false; } };
  const [wide, setWide] = useState(get);
  useEffect(() => {
    let mq; try { mq = window.matchMedia(query); } catch { return undefined; }
    const on = () => setWide(mq.matches); on();
    mq.addEventListener?.("change", on); return () => mq.removeEventListener?.("change", on);
  }, [query]);
  return wide;
}
