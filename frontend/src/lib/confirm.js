// "Are you sure?" questions. The normal app uses the browser's own question box. The browser-only test version runs
// inside a protected frame that blocks those boxes, so there the question is shown in the page instead (ConfirmHost).
const inPage = process.env.REACT_APP_DEMO === "1";
let show = null;
/** Resolves true when the person agrees. */
export function askConfirm(message) {
  if (!inPage || !show) return Promise.resolve(window.confirm(message));
  return new Promise(resolve => show({ message, resolve }));
}
export function registerConfirmHost(fn) { show = fn; return () => { if (show === fn) show = null; }; }
export const CONFIRM_IN_PAGE = inPage;
