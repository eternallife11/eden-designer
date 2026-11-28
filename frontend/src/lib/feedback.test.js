import { buildFeedback } from "./feedback";
import { makeT } from "@/i18n/core";
import "@/i18n/strings";

test("feedback contains the typed text and coarse context only: no tokens, notes or project data", () => {
  const text = buildFeedback({ form: { tried: "Abri o exemplo", expected: "ver plantas", happened: "ok" }, version: { version: "1", commit: "abc1234", mode: "review" }, lang: "pt-BR", screen: "390x844", browser: "Chrome" }, makeT("pt-BR"));
  expect(text).toMatch(/O que tentei: Abri o exemplo/);
  expect(text).toMatch(/commit abc1234/);
  expect(text).not.toMatch(/token|edit_token|#p=|eden\.projects|data:image/i);
  // blanks show a dash, not "undefined"
  expect(buildFeedback({}, makeT("en"))).not.toMatch(/undefined|\{/);
});
test("the function only accepts explicit fields (a project object passed by mistake is ignored)", () => {
  const text = buildFeedback({ form: {}, project: { id: "secret-id", edit_token: "SECRET" }, version: {} }, makeT("en"));
  expect(text).not.toMatch(/SECRET|secret-id/);
});
