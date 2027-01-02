import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askMentor, mentorStatus } from "@/lib/api";
import { useI18n } from "@/i18n";
import { FieldGuide } from "@/components/FieldGuide";

// Starter buttons send an intent (so they never depend on keywords) plus the sentence in the current language.
export const DEFAULT_STARTERS = [
  { intent: "rows", key: "mentor.s.rows" }, { intent: "chickens", key: "mentor.s.chickens" },
  { intent: "next", key: "mentor.s.next" }, { intent: "unknown", key: "mentor.s.unknown" },
  { intent: "winterGuide", key: "mentor.s.winterGuide" }, { intent: "rain", key: "mentor.s.rain" }, { intent: "roads", key: "mentor.s.roads" },
];

export function EdenMentor({ projectId, page = "designer", compact = false, starters = DEFAULT_STARTERS }) {
  const { t, lang } = useI18n();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);

  useEffect(() => { mentorStatus().then(setStatus).catch(() => setStatus(null)); }, []);

  async function ask(q = question, intent) {
    const message = q.trim();
    if (!message || !projectId) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const r = await askMentor({ project_id: projectId, message, page, lang, ...(intent ? { intent } : {}) });
      setAnswer(r.answer || ""); setResult(r);
    } catch (err) {
      const code = err?.response?.status;
      setError(code === 429 ? t("mentor.err.429") : code === 401 || code === 403 ? t("mentor.err.auth") : t("mentor.err.other"));
    } finally { setBusy(false); }
  }

  // Labels come from ids so they follow the interface language even after the language is switched.
  const modeId = result?.mode;
  const modeLabel = modeId && t.has(`mentor.mode.${modeId}`) ? t(`mentor.mode.${modeId}`) : (result?.mode_label || "");
  const missing = (result?.missing_ids || []).map(id => (t.has(`mentor.miss.${id}`) ? t(`mentor.miss.${id}`) : id));
  const truth = result?.truth_note_id === "truth" ? t("mentor.truth") : (result?.truth_note || "");

  return (
    <section className={`botanical-card rounded-3xl ${compact ? "p-4" : "p-5"}`} data-testid="eden-mentor" id="eden-mentor">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="chip">{t("mentor.chip")}</span>
          <h2 className={`serif text-[color:var(--forest-dark)] mt-2 ${compact ? "text-2xl" : "text-3xl"}`}>{t("mentor.h")}</h2>
          <p className="text-xs text-[color:var(--ink-soft)] mt-1 max-w-2xl">{t("mentor.intro")}</p>
          <p className="mt-2 text-[11px]" data-testid="mentor-operating-mode"><span className="chip">{status ? (status.hosted_enabled ? t("mentor.mode.hosted") : t("mentor.mode.local")) : t("mentor.mode.unchecked")}</span></p>
        </div>
        <div className="text-xl" aria-hidden="true">🌱</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {starters.map(s => { const label = s.key ? t(s.key) : s.label; return <button key={s.intent || label} type="button" onClick={() => { setQuestion(label); ask(label, s.intent); }} data-testid={`mentor-starter-${s.intent}`} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs">{label}</button>; })}
      </div>

      <div className="mt-4">
        <label className="sr-only" htmlFor="mentor-question">{t("mentor.h")}</label>
        <Textarea id="mentor-question" value={question} onChange={e => setQuestion(e.target.value)} rows={compact ? 2 : 3}
          placeholder={t("mentor.placeholder")} className="bg-white/65" data-testid="mentor-question" />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[10px] text-[color:var(--ink-soft)]">{t("mentor.privacy")}</p>
          <Button onClick={() => ask()} disabled={busy || !question.trim()} className="eden-btn-primary rounded-full px-5 min-h-[44px]" data-testid="mentor-ask">{busy ? t("mentor.thinking") : t("mentor.ask")}</Button>
        </div>
      </div>

      {error && <div role="alert" className="mt-4 rounded-xl border border-[color:var(--terracotta)]/40 bg-[color:var(--terracotta)]/10 p-3 text-sm">{error}</div>}
      {answer && <div className="mt-4 rounded-2xl border border-[color:var(--moss)]/40 bg-white/45 p-4" data-testid="mentor-answer" aria-live="polite">
        <div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]" data-testid="mentor-answer-mode">{modeLabel}</div>
        <p className="text-sm whitespace-pre-wrap mt-2 leading-relaxed">{answer}</p>
        {result?.guide && <div className="mt-3 rounded-2xl border border-[color:var(--stone-dark)] bg-white/40 p-3" data-testid="mentor-guide"><FieldGuide id={result.guide} compact headingLevel={3} /></div>}
        {missing.length > 0 && <div className="mt-3 text-xs" data-testid="mentor-missing"><strong>{t("mentor.missing")}</strong><ul className="list-disc ml-5 mt-1">{missing.map(m => <li key={m}>{m}</li>)}</ul></div>}
        {truth && <p className="text-[10px] text-[color:var(--ink-soft)] mt-3 pt-3 border-t border-[color:var(--stone-dark)]">{truth}</p>}
      </div>}
    </section>
  );
}
