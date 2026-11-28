/**
 * Feedback text for the reviewer to paste. It contains ONLY what the person typed plus coarse technical context
 * (version, mode, language, screen size, browser). It is built from explicit arguments and is never given a project,
 * its notes, photos or its private token.
 */
export function buildFeedback({ form = {}, version = {}, lang = "en", screen = "", browser = "" }, t) {
  const clean = (s) => String(s || "").trim() || "—";
  return [
    `${t("fb.out.tried")}: ${clean(form.tried)}`,
    `${t("fb.out.expected")}: ${clean(form.expected)}`,
    `${t("fb.out.happened")}: ${clean(form.happened)}`,
    "",
    `${t("fb.out.context")}:`,
    `- ${t("fb.out.version")}: ${version.version || "?"} · commit ${version.commit || "?"}`,
    `- ${t("fb.out.mode")}: ${version.mode || "?"}`,
    `- ${t("fb.out.language")}: ${lang}`,
    `- ${t("fb.out.screen")}: ${screen || "?"}`,
    `- ${t("fb.out.browser")}: ${browser || "?"}`,
  ].join("\n");
}
