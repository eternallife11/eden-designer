import { act } from "react";
import { createRoot } from "react-dom/client";
import "@/i18n/strings";
import { I18nProvider } from "@/i18n";
import { TipsProvider, useTips } from "@/components/onboarding/TipsContext";
import { QuickStartGuide } from "./QuickStartGuide";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host, root;
beforeEach(() => { window.localStorage.clear(); host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });

const status = { done: { land: false, scale: false, mode: false, draw: false, grow: false }, next: "land", count: 0 };
const noop = () => {};
const actions = { importMap: jest.fn(), setScale: noop, chooseFocus: noop, drawRow: noop, sketch: noop, contour: noop, addElement: noop, grow: noop };

function Harness() {
  const tips = useTips();
  return tips.isSeen("studio-quickstart") ? <p data-testid="hidden">hidden</p>
    : <QuickStartGuide status={status} focus={null} hasMap={false} actions={actions} onClose={noop} onHide={() => tips.dismiss("studio-quickstart")} />;
}
const q = (id) => host.querySelector(`[data-testid="${id}"]`);

test("five steps; compact shows the next step; scale waits for a map; All steps opens the list", () => {
  act(() => root.render(<I18nProvider><TipsProvider><Harness /></TipsProvider></I18nProvider>));
  expect(host.querySelectorAll('[data-testid^="qs-step-"]').length).toBe(5);
  act(() => q("qs-import").click());
  expect(actions.importMap).toHaveBeenCalled();
  expect(q("qs-scale")).toBeNull();   // compact: only the next step is open
  act(() => q("qs-step-scale").querySelector("button").click());
  expect(q("qs-scale").disabled).toBe(true);   // no map yet
  act(() => q("qs-toggle-all").click());
  expect(q("qs-all")).toBeTruthy();
});

test("'Don't show this again' is remembered on this device", () => {
  act(() => root.render(<I18nProvider><TipsProvider><Harness /></TipsProvider></I18nProvider>));
  act(() => q("qs-hide").click());
  expect(q("hidden")).toBeTruthy();
  expect(JSON.parse(window.localStorage.getItem("eden.tips.v1")).seen).toContain("studio-quickstart");
  // a fresh visit on the same device keeps it hidden
  act(() => root.unmount()); root = createRoot(host);
  act(() => root.render(<I18nProvider><TipsProvider><Harness /></TipsProvider></I18nProvider>));
  expect(q("quick-start")).toBeNull();
});
