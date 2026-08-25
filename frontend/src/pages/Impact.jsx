import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { feedbackSummary, api } from "@/lib/api";

export default function Impact() {
  const [data, setData] = useState(null);
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([feedbackSummary(), api.get("/expert-requests/count").then(r => r.data)])
      .then(([f, e]) => { setData(f); setExpert(e); })
      .finally(() => setLoading(false));
  }, []);

  const awaiting = !data || data.awaiting_pilot_data;

  const stat = (label, value, suffix = "") => (
    <div className="parchment-card rounded-2xl p-5">
      <div className="text-xs uppercase tracking-widest text-[color:var(--ink-soft)]">{label}</div>
      <div className="serif text-3xl text-[color:var(--forest-dark)] mt-1">
        {awaiting || value === null || value === undefined ? <span className="hand text-2xl text-[color:var(--moss)]">Awaiting pilot data</span> : `${value}${suffix}`}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="max-w-5xl mx-auto px-5 py-10">
        <h1 className="serif text-4xl text-[color:var(--forest-dark)]">Founder impact — Builder Fest submission view</h1>
        <p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-2xl">
          These numbers reflect only real feedback from real pilot users. Nothing is projected, extrapolated, or invented.
          If the number is not yet real, we say so.
        </p>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6" data-testid="impact-stats">
          {stat("Pilot responses", data?.count ?? 0)}
          {stat("Avg time to first usable plan (min)", data?.avg_time_to_plan_minutes)}
          {stat("Avg clarity before (1–5)", data?.avg_clarity_before)}
          {stat("Avg clarity after (1–5)", data?.avg_clarity_after)}
          {stat("Understand next 3 actions", data?.understands_next_actions_pct, "%")}
          {stat("Would like expert review", data?.wants_expert_review_pct, "%")}
          {stat("Summary judged useful", data?.summary_useful_pct, "%")}
          {stat("Expert review requests submitted", expert?.count ?? 0)}
        </div>
        {loading && <div className="text-xs text-[color:var(--ink-soft)] mt-4">Loading…</div>}
        <p className="text-xs text-[color:var(--ink-soft)] mt-6 max-w-3xl">
          Note: this MVP does not claim ecological outcomes, time savings for real quintas, or consultation conversion.
          Those claims require a running pilot with paired baseline measurements over multiple seasons.
        </p>
      </section>
    </div>
  );
}
