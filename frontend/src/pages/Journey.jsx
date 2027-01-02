import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Tip } from "@/components/onboarding/Tip";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { saveFailKey } from "@/lib/saveErrors";
import { useI18n } from "@/i18n";
import { JOURNEY_STEPS, JOURNEY_TOOLS, journeyStatus, setJourneyMark, nextStep } from "@/rules/journey";

const ICONS = { s1: "👁️", s2: "🗺️", s3: "🛤️", s4: "💧", s5: "🍂", s6: "🌳", s7: "🍐", s8: "📋" };
const ART = { s6: "/knowledge/abundant-edge-both-sides.svg", s8: "/knowledge/growth-storyboard-abundant-edge.svg" };
const TONE = { done: "bg-[#e8f1e3] text-[#2f5d3a]", started: "bg-[#fbf1e4] text-[#7a5520]", todo: "bg-white/70 text-[color:var(--ink-soft)]" };
// Step-specific tips for the guidance tracks.
const STEP_TIPS = { s1: [["wObserve", ["water"]], ["unknown", ["all"]]], s4: [["wSlow", ["water"]], ["wSafety", ["water", "food_forest"]]],
  s5: [["ffSupport", ["food_forest"]]], s6: [["ffEdge", ["food_forest"]], ["wContour", ["water"]]], s7: [["ffLayers", ["food_forest"]], ["ffSpacing", ["food_forest"]]] };

export default function Journey() {
  const { id } = useParams();
  const { t } = useI18n();
  const [project, setProject] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); }
    catch { const c = readCache(id); if (c) setProject(c); else toast.error(t("cr.ui.loadFail")); }
  })(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!project) return <div className="min-h-screen"><Nav /><p className="p-6 text-sm" role="status">{t("journey.loading")}</p></div>;
  const state = project.state || {};
  const statuses = journeyStatus(state);
  const done = statuses.filter(s => s.status === "done").length;
  const next = nextStep(statuses);
  const current = open || next || "s1";

  async function mark(stepId, value) {
    try {
      const updated = await updateProject(id, { state: { ...state, journey: setJourneyMark(state, stepId, value) } });
      setProject(updated); cacheProject(updated);
    } catch (err) { toast.error(t(saveFailKey(err))); }
  }

  return <div className="min-h-screen botanical-page-wash"><Nav project={project} />
    <main className="max-w-5xl mx-auto px-4 sm:px-5 py-6">
      <span className="chip">{t("journey.chip")}</span>
      <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-2">{t("journey.h1")}</h1>
      <p className="mt-2 text-[color:var(--ink-soft)] max-w-3xl">{t("journey.intro")}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link to={`/project/${id}/workspace`} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="journey-jump">{t("journey.jump")}</Link>
        <span className="text-sm" data-testid="journey-progress">{t("journey.progress", { done })}</span>
      </div>
      <Tip id="journey" className="mt-4 max-w-2xl" />

      <ol className="mt-5 grid gap-3" data-testid="journey-steps">
        {JOURNEY_STEPS.map((step, i) => {
          const st = statuses[i];
          const isOpen = current === step.id;
          return <li key={step.id} className={`parchment-card rounded-2xl ${isOpen ? "ring-2 ring-[color:var(--forest)]" : ""}`} data-testid={`journey-${step.id}`}>
            <button type="button" className="w-full text-left p-4 min-h-[56px] flex items-center gap-3" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "none" : step.id)}>
              <span aria-hidden="true" className="text-2xl w-8 text-center">{ICONS[step.id]}</span>
              <span className="flex-1 min-w-0"><span className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{t("journey.step", { n: i + 1 })}</span>
                <span className="block serif text-xl text-[color:var(--forest-dark)]">{t(`journey.${step.id}.title`)}</span></span>
              <span className={`text-xs rounded-full px-3 py-1 ${TONE[st.status]}`} data-testid={`journey-${step.id}-status`}>{t(`journey.status.${st.status}`)}</span>
            </button>
            {isOpen && <div className="px-4 pb-4 -mt-1">
              <p className="text-sm">{t(`journey.${step.id}.why`)}</p>
              {ART[step.id] && <img src={ART[step.id]} alt="" className="mt-3 w-full max-w-xl rounded-xl border border-[color:var(--stone-dark)] bg-white" loading="lazy" />}
              {(STEP_TIPS[step.id] || []).map(([tipId, tracks]) => <Tip key={tipId} id={tipId} tracks={tracks} className="mt-3 max-w-xl" />)}
              <div className="mt-3 flex flex-wrap gap-2">
                {step.tools.map(tool => <Link key={tool} to={JOURNEY_TOOLS[tool](id)} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm inline-flex items-center" data-testid={`journey-${step.id}-tool-${tool}`}>{t(`journey.tool.${tool}`)} →</Link>)}
              </div>
              <p className="mt-3 text-xs text-[color:var(--ink-soft)]">{t(`journey.status.${st.auto}`)} {t("journey.statusAuto")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {st.status !== "done"
                  ? <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" onClick={() => mark(step.id, "done")} data-testid={`journey-${step.id}-done`}>{t("journey.markDone")}</button>
                  : <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" onClick={() => mark(step.id, st.auto === "done" ? "open" : null)} data-testid={`journey-${step.id}-reopen`}>{t("journey.markOpen")}</button>}
                {i < JOURNEY_STEPS.length - 1 && <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-sm" onClick={() => setOpen(JOURNEY_STEPS[i + 1].id)}>{t("journey.next")}</button>}
              </div>
            </div>}
          </li>;
        })}
      </ol>
    </main>
  </div>;
}
