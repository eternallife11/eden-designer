import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { StorageExplainer } from "@/components/StorageExplainer";
import { Tip } from "@/components/onboarding/Tip";
import { TipsSettings } from "@/components/onboarding/WelcomeGuide";
import { appVersion } from "@/lib/api";
import { buildFeedback } from "@/lib/feedback";
import { useI18n } from "@/i18n";
import { LINKS } from "@/data/links";

export default function About() {
  const { t, lang } = useI18n();
  const [ver, setVer] = useState(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState({ tried: "", expected: "", happened: "" });
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(null);
  useEffect(() => { appVersion().then(setVer).catch(() => setFailed(true)); }, []);
  const { hash } = useLocation();
  useEffect(() => { if (hash === "#feedback") setTimeout(() => document.getElementById("feedback")?.scrollIntoView({ block: "start" }), 50); }, [hash]);

  const modeText = ver ? (t.has(`about.mode.${ver.mode}`) ? t(`about.mode.${ver.mode}`) : t("about.mode.other", { mode: ver.mode })) : "";
  async function copy() {
    const out = buildFeedback({ form, version: ver || {}, lang, screen: `${window.innerWidth}x${window.innerHeight}`, browser: navigator.userAgent }, t);
    setText(out);
    try { await navigator.clipboard.writeText(out); setCopied(true); } catch { setCopied(false); }
  }
  const field = (k) => <label className="block text-sm font-medium mt-3">{t(`fb.${k}`)}
    <textarea rows={2} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} data-testid={`fb-${k}`} className="mt-1 w-full rounded-xl border border-[color:var(--stone-dark)] bg-white/70 px-3 py-2 text-base" /></label>;

  return <div className="min-h-screen botanical-page-wash"><Nav /><main className="max-w-3xl mx-auto px-4 sm:px-5 py-8 grid gap-5">
    <h1 className="serif text-4xl text-[color:var(--forest-dark)]">{t("about.title")}</h1>
    <p>{t("about.intro")}</p>
    <section className="parchment-card rounded-2xl p-5 text-sm" data-testid="about-version">
      <h2 className="serif text-xl text-[color:var(--forest-dark)]">{t("about.version")}</h2>
      {ver && <><p className="mt-2" data-testid="about-version-line">{t("about.versionLine", { version: ver.version, commit: ver.commit, built: ver.built_at })}</p>
        <p data-testid="about-mode">{t("about.mode", { mode: modeText })}</p>
        <p>{ver.hosted_ai ? "" : t("about.hostedOff")}</p></>}
      {failed && <p role="alert" className="mt-2 text-red-800">{t("about.apiFail")}</p>}
      <p className="mt-2">{t("about.offline")}</p>
      <p className="mt-2">{t("about.link")}</p>
      <p className="mt-2" data-testid="about-translation">{t("about.translation")}</p>
    </section>
    <StorageExplainer />
    <TipsSettings />
    <section className="parchment-card rounded-2xl p-5 text-sm" data-testid="about-checklist">
      <h2 className="serif text-xl text-[color:var(--forest-dark)]">{t("about.check.h")}</h2>
      <ol className="list-decimal ml-5 mt-2 space-y-1">{[1, 2, 3, 4, 5, 6].map(n => <li key={n}>{t(`about.check.${n}`)}</li>)}</ol>
      <p className="mt-3 text-[color:var(--ink-soft)]">{t("about.check.tech")}</p>
    </section>
    <Tip id="feedback" />
    <section className="parchment-card rounded-2xl p-5 text-sm" data-testid="about-feedback" id="feedback">
      <h2 className="serif text-xl text-[color:var(--forest-dark)]">{t("fb.h")}</h2>
      <p className="mt-1 text-[color:var(--ink-soft)]">{t("fb.intro")}</p>
      {field("tried")}{field("expected")}{field("happened")}
      <button type="button" onClick={copy} className="mt-3 eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="fb-copy">{t("fb.copy")}</button>
      {copied !== null && <p role="status" className="mt-2">{copied ? t("fb.copied") : t("fb.manual")}</p>}
      {text && <textarea readOnly aria-label={t("fb.h")} value={text} className="mt-2 w-full min-h-[200px] rounded-xl border bg-white/70 p-3 text-sm" data-testid="fb-text" />}
      {text && <div className="mt-3" data-testid="fb-send"><p className="font-semibold">{t("fb.send")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px] inline-flex items-center" data-testid="fb-email" href={`mailto:${LINKS.email}?subject=${encodeURIComponent(t("fb.subject"))}&body=${encodeURIComponent(text)}`}>{t("fb.email")}</a>
          <a className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px] inline-flex items-center" data-testid="fb-whatsapp" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${LINKS.whatsapp}?text=${encodeURIComponent(`${t("fb.subject")}\n\n${text}`)}`}>{t("fb.whatsapp")}</a>
        </div><p className="mt-1 text-xs text-[color:var(--ink-soft)]">{t("fb.sendNote")}</p></div>}
    </section>
  </main></div>;
}
