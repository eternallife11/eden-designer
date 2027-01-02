import { act } from "react";
import { createRoot } from "react-dom/client";
import "@/i18n/strings";
import { I18nProvider } from "@/i18n";
import { NumberInput } from "./NumberInput";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host, root;
beforeEach(() => { window.localStorage.clear(); host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });

const setValue = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
const view = (value, onCommit) => act(() => root.render(<I18nProvider><NumberInput label="Width" value={value} onCommit={onCommit} testId="w" /></I18nProvider>));

test("a save arriving while someone types does not overwrite the box (was 6 + 14 = 614)", () => {
  const onCommit = jest.fn();
  view(6, onCommit);
  const input = host.querySelector('[data-testid="w"]');
  act(() => { input.focus(); setValue(input, "14"); });
  view(6.0001, onCommit);           // the saved element comes back while the box still has focus
  expect(input.value).toBe("14");
  act(() => { input.blur(); });
  expect(onCommit).toHaveBeenCalledWith(14);
});

test("the box follows the saved value when nobody is typing in it", () => {
  view(6, jest.fn());
  const input = host.querySelector('[data-testid="w"]');
  view(9, jest.fn());
  expect(input.value).toBe("9");
});
