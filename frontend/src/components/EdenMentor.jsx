import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askMentor, mentorStatus } from "@/lib/api";

const STARTERS = [
  "What should I check before fixing these rows?",
  "How could chickens fit into this design?",
  "What is the smallest regenerative next step?",
  "What is still unknown from this map or photo?",
];

export function EdenMentor({ projectId, page = "designer", compact = false, starters = STARTERS }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [mode, setMode] = useState("");
  const [truthNote, setTruthNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [modeLabel, setModeLabel] = useState("");
  const [missing, setMissing] = useState([]);
  const [status, setStatus] = useState(null);

  useEffect(() => { mentorStatus().then(setStatus).catch(() => setStatus(null)); }, []);

  async function ask(q = question) {
    const message = q.trim();
    if (!message || !projectId) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const result = await askMentor({ project_id: projectId, message, page });
      setAnswer(result.answer || ""); setMode(result.mode || ""); setTruthNote(result.truth_note || "");
      setModeLabel(result.mode_label || ""); setMissing(result.missing || []);
    } catch (err) {
      const code = err?.response?.status;
      setError(code === 429 ? "Eden Mentor needs a short pause for this project. Try again in a few minutes."
        : code === 401 || code === 403 ? "This device does not hold this project's private link, so Mentor cannot read it."
        : "Eden Mentor could not answer right now. Your design work is still saved separately.");
    } finally { setBusy(false); }
  }

  return (
    <section className={`botanical-card rounded-3xl ${compact ? "p-4" : "p-5"}`} data-testid="eden-mentor">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="chip">Eden Mentor · design copilot</span>
          <h2 className={`serif text-[color:var(--forest-dark)] mt-2 ${compact ? "text-2xl" : "text-3xl"}`}>Ask the living design a question</h2>
          <p className="text-xs text-[color:var(--ink-soft)] mt-1 max-w-2xl">Project-aware guidance. It reads your recorded facts (not your photos, notes or map shapes), names what is missing and never changes your design by itself.</p>
          <p className="mt-2 text-[11px]" data-testid="mentor-operating-mode"><span className="chip">{status ? (status.hosted_enabled ? "AI-assisted when available" : "Local guidance · no AI") : "Mode not checked yet"}</span></p>
        </div>
        <div className="text-xl" aria-hidden="true">🌱</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {starters.map(s => <button key={s} onClick={() => { setQuestion(s); ask(s); }} className="eden-btn-ghost rounded-full px-3 py-1.5 text-[11px]">{s}</button>)}
      </div>

      <div className="mt-4">
        <Textarea value={question} onChange={e => setQuestion(e.target.value)} rows={compact ? 2 : 3}
          placeholder="e.g. I have an east-west contour row with olives. How should I think about shade and lower crops?"
          className="bg-white/65" data-testid="mentor-question" />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[10px] text-[color:var(--ink-soft)]">Private project photos are not sent through this text Mentor endpoint.</p>
          <Button onClick={() => ask()} disabled={busy || !question.trim()} className="eden-btn-primary rounded-full px-5" data-testid="mentor-ask">{busy ? "Thinking…" : "Ask Eden"}</Button>
        </div>
      </div>

      {error && <div className="mt-4 rounded-xl border border-[color:var(--terracotta)]/40 bg-[color:var(--terracotta)]/10 p-3 text-sm">{error}</div>}
      {answer && <div className="mt-4 rounded-2xl border border-[color:var(--moss)]/40 bg-white/45 p-4" data-testid="mentor-answer">
        <div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]" data-testid="mentor-answer-mode">{modeLabel || (mode.includes("hosted") ? "AI-assisted answer" : "Local guidance")}</div>
        <p className="text-sm whitespace-pre-wrap mt-2 leading-relaxed">{answer}</p>
        {missing.length > 0 && <div className="mt-3 text-xs" data-testid="mentor-missing"><strong>Would most improve this advice:</strong><ul className="list-disc ml-5 mt-1">{missing.map(m => <li key={m}>{m}</li>)}</ul></div>}
        {truthNote && <p className="text-[10px] text-[color:var(--ink-soft)] mt-3 pt-3 border-t border-[color:var(--stone-dark)]">{truthNote}</p>}
      </div>}
    </section>
  );
}
