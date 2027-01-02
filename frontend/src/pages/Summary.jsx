import { LocalText } from "@/i18n/LocalText";
import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { getProject, submitFeedback, requestExpert, cacheProject, readCache } from "@/lib/api";
import { ExportButton } from "@/components/ExportButton";
import { PLANTS, PLANT_MAP, DEFAULT_SYNTROPIC_ROW } from "@/data/plants";
import { analyseContext, collectUnknowns, computePriorities, ninetyDayPlan, contextEmptyMessage } from "@/rules/engine";
import { regenerate } from "@/rules/regenerate";
import { makeItRealDeck, typeLabel, goalLabel } from "@/data/quickStart";
import { groupObservationsForSummary, statusLine, EMPTY_OBSERVATIONS_TEXT, OBS_TYPE_MAP } from "@/data/observations";
import { OLIVE_GROVE_COMPANION_ROW, hasOliveGroveCompanionRow } from "@/data/starterPatterns";
import { LINKS } from "@/data/links";
import { PrintPlan } from "@/components/print/PrintPlan";
import { ContourRowReport } from "@/components/print/ContourRowReport";
import { describeArea, withUnit } from "@/lib/provenance";
import { ArtworkPage } from "@/components/print/ArtworkPage";
import { SummaryDemoSite } from "@/components/SummaryDemoSite";
import { toast } from "sonner";
import { projectBrief } from "@/lib/projectBrief";
import PilotSummary from "@/pages/PilotSummary";
import { isPilotOnly } from "@/lib/pilotBrief";

function Section({ title, children }) {
  return (
    <section className="mb-6">
      <h2 className="serif text-2xl text-[color:var(--forest-dark)] border-b border-[color:var(--stone-dark)] pb-1">{title}</h2>
      <div className="mt-3 text-sm">{children}</div>
    </section>
  );
}

export default function Summary() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [expertOpen, setExpertOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try { const p = await getProject(id); setProject(p); cacheProject(p); }
      catch { const c = readCache(id); if (c) setProject(c); else toast.error("Could not load"); }
    })();
  }, [id]);

  const state = useMemo(() => project?.state || {}, [project]);
  const context = useMemo(() => analyseContext(state), [state]);
  const unknowns = useMemo(() => collectUnknowns(state.intake || {}), [state]);
  const priorities = useMemo(() => computePriorities(state), [state]);
  const plan = useMemo(() => ninetyDayPlan(state), [state]);
  const deckSections = useMemo(() => makeItRealDeck(state), [state]);
  const intakeEmpty = useMemo(() => !Object.values(state.intake || {}).some(v => v && typeof v === "object" && Object.keys(v).length > 0), [state]);
  const showSyntropicRow = !!state.syntropicRow || !!state.demo || ["syntropic_row", "food_forest"].includes(state.quick?.type);
  const obsGroups = useMemo(() => groupObservationsForSummary(state.canvas?.features), [state]);
  const obsCount = useMemo(() => (state.canvas?.features || []).filter(f => f.type === "observation").length, [state]);
  const concepts = useMemo(() => (state.canvas?.features || []).filter(f => f.type === "waterConcept" || f.type === "zone"), [state]);
  const oliveStarterApplied = useMemo(() => hasOliveGroveCompanionRow(state), [state]);
  const findings = useMemo(() => regenerate(state), [state]);
  const needsChecking = useMemo(() => (state.canvas?.features || []).filter(f => f.type === "observation" && f.status === "needs_checking"), [state]);

  if (!project) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm"><LocalText id="ui.33ce417454bf"/></div></div>;

  if (isPilotOnly(state)) return <PilotSummary project={project} />;

  const shortlist = (state.shortlist || []).map(id => PLANTS.find(p => p.id === id)).filter(Boolean);
  const row = state.syntropicRow || DEFAULT_SYNTROPIC_ROW;
  const vision = state.intake?.goals?.three_years || state.quick?.goals?.map(goalLabel).join(", ") || state.intake?.welcome?.goal;

  return (
    <div className="min-h-screen">
      <Nav project={project} right={
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.print()} className="eden-btn-ghost rounded-full text-xs" data-testid="summary-print-btn"><LocalText id="ui.42fc8dc57457"/></Button>
          <ExportButton projectId={project.id} name={project.name} testId="summary-export-btn" className="eden-btn-ghost rounded-full text-xs min-h-[40px] px-4 border border-[color:var(--stone-dark)]" />
          <Button onClick={() => setFeedbackOpen(true)} className="eden-btn-primary rounded-full text-xs" data-testid="summary-open-feedback-btn"><LocalText id="ui.e0517df0cd3f"/></Button>
        </div>
      } />
      <section className="max-w-3xl mx-auto px-5 py-8 print:py-0 print:max-w-none">
        <div className="print-summary parchment-card rounded-2xl p-6 print:shadow-none print:rounded-none">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest text-[color:var(--moss)]"><LocalText id="ui.82342f78cb9f"/></div>
              <h1 className="serif text-4xl text-[color:var(--forest-dark)] mt-1">{project.name}</h1>
              <p className="text-xs text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.8eefdd52ad2d"/> {new Date().toLocaleString()} <LocalText id="ui.6fef398b108f"/> {project.pathway}</p>
            </div>
            <span className="chip"><LocalText id="ui.07630baff8f6"/></span>
          </div>

          {vision && (
            <Section title="Vision">
              <p className="hand text-lg text-[color:var(--forest)]">{vision}</p>
            </Section>
          )}

          {state.quick && (
            <Section title="Quick project">
              <div><strong><LocalText id="ui.ee3fb11d05c9"/></strong> {typeLabel(state.quick.type)}</div>
              <div><strong><LocalText id="ui.1f5aebde5b7c"/></strong> {(state.quick.goals || []).map(goalLabel).join(", ") || "none selected"}</div>
              {state.canvas?.underlay?.dataUrl && (
                <div className="mt-1"><strong><LocalText id="ui.f0d51e1eb7f4"/></strong> <LocalText id="ui.c1b39162583e"/></div>
              )}
            </Section>
          )}

          <Section title="Context">
            <div><strong><LocalText id="ui.25cdc1ce58c5"/></strong> {state.intake?.locate?.region || "not answered"}</div>
            <div data-testid="summary-area"><strong><LocalText id="ui.8fe9db16be51"/></strong> {describeArea(state.intake?.locate)?.text || "unknown"}</div>
            <div><strong><LocalText id="ui.a438369407fa"/></strong> {withUnit(state.intake?.landform?.slope_avg_pct, "%")}</div>
            <div><strong><LocalText id="ui.ef71022a9ba2"/></strong> {state.intake?.landform?.aspect || "unknown"}</div>
            <div><strong><LocalText id="ui.46cfc3726bd9"/></strong> {withUnit(state.intake?.climate?.rainfall_mm, " mm/year")}</div>
            <div><strong><LocalText id="ui.4ec689b96327"/></strong> {state.intake?.welcome?.goal || "not stated"}</div>
          </Section>

          <Section title="Current plan & legend"><PrintPlan state={state} /></Section>

          {state.contourRow && <Section title="Contour food-forest row"><ContourRowReport row={state.contourRow} /></Section>}

          {state.site && (
            <Section title="Site layout & design vision">
              <SummaryDemoSite state={state} />
            </Section>
          )}

          <Section title="Opportunities · Constraints · Conflicts">
            <div className="grid sm:grid-cols-3 gap-3">
              {[["Opportunities", context.opportunities], ["Constraints", context.constraints], ["Conflicts", context.conflicts]].map(([t, arr]) => (
                <div key={t}>
                  <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">{t}</div>
                  <ul className="mt-1 space-y-1 list-disc list-inside">
                    {arr.length === 0 ? <li className="italic text-[color:var(--ink-soft)]">{contextEmptyMessage(state)}</li> : arr.map((x, i) => <li key={i}>{x}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Important unknowns">
            {intakeEmpty ? (
              <div className="text-[color:var(--ink)]" data-testid="summary-unknowns-empty"> <LocalText id="ui.9fd303685a32"/> </div>
            ) : unknowns.length === 0 ? (
              <div className="italic text-[color:var(--ink-soft)]"><LocalText id="ui.6007f8d3801b"/></div>
            ) : (
              <ul className="grid sm:grid-cols-2 gap-1 list-disc list-inside">
                {unknowns.map((u, i) => <li key={i}><span className="uppercase tracking-widest text-[10px]">{u.section}</span> · {u.item}</li>)}
              </ul>
            )}
          </Section>

          {oliveStarterApplied && (
            <Section title="Applied starter pattern">
              <div data-testid="summary-olive-starter">
                <strong>{OLIVE_GROVE_COMPANION_ROW.title}</strong> — <em>{OLIVE_GROVE_COMPANION_ROW.truthLabel}</em>
                <div className="mt-1 text-[color:var(--ink-soft)]"><LocalText id="ui.55668cbb530b"/></div>
              </div>
            </Section>
          )}

          <Section title="Field observations">
            <p className="text-xs text-[color:var(--ink-soft)] mb-2"> <LocalText id="ui.8e5be960918f"/> </p>
            {obsCount === 0 ? (
              <div className="italic text-[color:var(--ink-soft)]" data-testid="summary-observations-empty">{EMPTY_OBSERVATIONS_TEXT}</div>
            ) : (
              <div data-testid="summary-observations">
                {[["Seen on site", obsGroups.seen], ["Needs checking", obsGroups.checking]].map(([groupLabel, bucket]) => (
                  Object.keys(bucket).length > 0 && (
                    <div key={groupLabel} className="mb-2">
                      <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">{groupLabel}</div>
                      {Object.entries(bucket).map(([obsLabel, items]) => (
                        <div key={obsLabel} className="ml-2">
                          <strong>{obsLabel}</strong>
                          <ul className="list-disc list-inside">
                            {items.map(o => (
                              <li key={o.id}>
                                {statusLine(o)}{o.date ? ` · ${o.date}` : ""}
                                {o.windDir ? ` · wind usually comes from ${o.windDir}` : ""}
                                {o.note ? ` — ${o.note}` : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )
                ))}
              </div>
            )}
            {concepts.length > 0 && (
              <div className="mt-3">
                <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.cfd72e04756c"/></div>
                <ul className="list-disc list-inside ml-2">
                  {concepts.map(c => (
                    <li key={c.id}>{c.label || c.type}{c.type === "waterConcept" ? " (requires qualified review before any construction)" : ""}</li>
                  ))}
                </ul>
              </div>
            )}
          </Section>

          <Section title="Exactly three priorities">
            <ol className="list-decimal list-inside space-y-2">
              {priorities.map((p, i) => (
                <li key={i}><strong>{p.title}.</strong> {p.rationale} <em><LocalText id="ui.537761b6a635"/></em> {p.action}</li>
              ))}
            </ol>
          </Section>

          <Section title="Regeneration roadmap">
            <p className="text-xs text-[color:var(--ink-soft)] mb-2"><LocalText id="ui.2f824b176035"/></p>
            <div className="grid sm:grid-cols-4 gap-3">
              {[
                { t: "Now", items: ["Observe and mark what is already alive.", "Protect and cover any bare soil.", plan[0]?.items?.[1]].filter(Boolean) },
                { t: "Next season", items: ["Establish living ground cover and biomass.", "Place structural trees at wide spacing.", "Sketch water as concept only (if on slope)."] },
                { t: "Year 1", items: ["Add mid-canopy fruit and support species.", "Begin chop-and-drop and first pruning.", "Review what lived through the first summer."] },
                { t: "Years 2\u20135", items: ["Fill lower strata; thin pioneers.", "Deepen shade, diversity and yields.", "Confirm any earthworks with qualified review before building."] },
              ].map((p, i) => (
                <div key={i} className="parchment-card rounded-xl p-3" data-testid={`roadmap-phase-${i}`}>
                  <div className="serif text-lg text-[color:var(--forest-dark)]">{p.t}</div>
                  <ul className="mt-1 list-disc list-inside text-xs space-y-1">{p.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
                </div>
              ))}
            </div>
          </Section>

          {findings.length > 0 && (
            <Section title="Top opportunities to regenerate">
              <ul className="space-y-2" data-testid="summary-regenerate">
                {findings.map(f => (
                  <li key={f.id}><strong>{f.title}.</strong> {f.suggestion} <em className="text-[color:var(--ink-soft)]"><LocalText id="ui.01bb3cc1876b"/> {f.why}</em></li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="What to observe next · What still needs verifying">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.7a2187b3d400"/></div>
                <ul className="mt-1 list-disc list-inside text-sm">
                  <li><LocalText id="ui.ed2b44f0e6da"/></li>
                  <li><LocalText id="ui.930b7326391c"/></li>
                  <li><LocalText id="ui.2f275f61d762"/></li>
                </ul>
              </div>
              <div>
                <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.c4659c1dc67e"/></div>
                {unknowns.length === 0 && needsChecking.length === 0 ? (
                  <div className="italic text-[color:var(--ink-soft)] text-sm mt-1"><LocalText id="ui.ec2d9ca7eebd"/></div>
                ) : (
                  <ul className="mt-1 list-disc list-inside text-sm">
                    {unknowns.slice(0, 6).map((u, i) => <li key={`u${i}`}><span className="uppercase tracking-widest text-[10px]">{u.section}</span> · {u.item}</li>)}
                    {needsChecking.map(o => <li key={o.id}><LocalText id="ui.bbec5f2d70b9"/> {OBS_TYPE_MAP[o.obsType]?.label || o.obsType}{o.note ? ` — ${o.note}` : ""}</li>)}
                  </ul>
                )}
              </div>
            </div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.ab4497a03d45"/></p>
          </Section>

          {showSyntropicRow && (
            <Section title="Syntropic row">
              <div><strong>{row.name}</strong>{row.length_m ? ` — ${row.length_m} m` : ""}{row.spacing_m ? `, avg spacing ${row.spacing_m} m` : ""}</div>
              <ul className="mt-1 list-disc list-inside">
                {row.members.map((m, i) => {
                  const p = PLANTS.find(pp => pp.id === m.plantId);
                  return <li key={i}>{p?.common} <em>({p?.stratum} / {p?.lifecycle})</em> — {m.role}{m.note ? ` — ${m.note}` : ""}</li>;
                })}
              </ul>
            </Section>
          )}

          {shortlist.length > 0 && (
            <Section title="Plant shortlist">
              <ul className="list-disc list-inside">
                {shortlist.map(p => <li key={p.id}>{p.common} <em>({p.latin})</em> — {p.stratum}, {p.evidence}</li>)}
              </ul>
            </Section>
          )}

          <Section title="90-day action plan">
            {plan.map((phase, i) => (
              <div key={i} className="mb-2">
                <div className="font-semibold">{phase.window}</div>
                <ul className="list-disc list-inside">
                  {phase.items.map((x, j) => <li key={j}>{x}</li>)}
                </ul>
              </div>
            ))}
          </Section>

          <Section title="Calm next steps — actions">
            {deckSections.map(s => (
              <div key={s.id} className="mb-2">
                <div className="font-semibold">{s.label}</div>
                <ul className="list-disc list-inside">
                  {s.cards.map(c => {
                    const st = state.deck?.[c.id];
                    const status = c.blocked ? "blocked" : (st?.status || "open");
                    return (
                      <li key={c.id}>
                        <strong>{c.title}</strong> — {status}
                        {st?.note ? ` — note: ${st.note}` : ""}
                        {c.blocked && c.blockReason ? ` (${c.blockReason})` : ""}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </Section>

          <Section title="Safety">
            <div><LocalText id="ui.f479f9ee4444"/> <strong>{state.waterSafetyAck ? "recorded" : "not recorded"}</strong>.</div>
            <div className="mt-1"><LocalText id="ui.67376795d618"/> <strong>{state.fireSafetyAck?.acknowledged ? `recorded ${new Date(state.fireSafetyAck.at).toLocaleString()}` : "not recorded"}</strong>.</div>
            {state.fireSafetyAck?.acknowledged && (
              <div className="mt-1 text-xs text-[color:var(--ink-soft)]">
                {state.fireSafetyAck.notes && <div><em><LocalText id="ui.9c3befe7e22c"/></em> {state.fireSafetyAck.notes}</div>}
                {state.fireSafetyAck.observations?.access && <div><em><LocalText id="ui.b8cf58c26e4f"/></em> {state.fireSafetyAck.observations.access}</div>}
                {state.fireSafetyAck.observations?.dry_windy && <div><em><LocalText id="ui.787de4fa0774"/></em> {state.fireSafetyAck.observations.dry_windy}</div>}
                {state.fireSafetyAck.observations?.buildings_routes && <div><em><LocalText id="ui.66ab14e590f6"/></em> {state.fireSafetyAck.observations.buildings_routes}</div>}
              </div>
            )}
            <div className="text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.333447cefdbb"/></div>
          </Section>

          {state.site && <ArtworkPage art={state.demoArt} />}

          <div className="mt-6 print:hidden"><Button type="button" variant="outline" className="eden-btn-ghost rounded-full" data-testid="copy-project-brief" onClick={async () => { setBriefOpen(true); setBriefCopied(false); try { await navigator.clipboard.writeText(projectBrief(project)); setBriefCopied(true); } catch {} }}><LocalText id="ui.7976f713a2c7"/></Button>{briefOpen && <div className="mt-3"><p role="status" className="text-sm">{briefCopied ? "Copied to clipboard." : "Clipboard unavailable. Select and copy the text below."}</p><label className="text-sm"><LocalText id="ui.e82cd59b227d"/><textarea readOnly value={projectBrief(project)} className="mt-2 w-full min-h-[220px] rounded-xl border bg-white/70 p-3 text-sm" data-testid="project-brief-text" /></label></div>}</div>
          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            <Button onClick={() => setExpertOpen(true)} className="eden-btn-primary rounded-full" data-testid="summary-request-expert-btn"><LocalText id="ui.f915eb7e8f7a"/></Button>
            <a href={LINKS.workWithBenjy} target="_blank" rel="noreferrer" data-testid="summary-benjy-link"><Button variant="outline" className="eden-btn-ghost rounded-full"><LocalText id="ui.dfc8de60a539"/></Button></a>
            <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" data-testid="summary-library-link"><Button variant="outline" className="eden-btn-ghost rounded-full"><LocalText id="ui.85869558338b"/></Button></a>
            <Link to={`/project/${id}/workspace`}><Button variant="outline" className="eden-btn-ghost rounded-full"><LocalText id="ui.eaae411af094"/></Button></Link>
          </div>
        </div>
      </section>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} projectId={id} />
      <ExpertDialog open={expertOpen} onOpenChange={setExpertOpen} projectId={id} />
    </div>
  );
}

function FeedbackDialog({ open, onOpenChange, projectId }) {
  const [form, setForm] = useState({
    time_to_plan_minutes: "", clarity_before: 3, clarity_after: 4,
    understands_next_actions: true, unanswered_questions: "",
    wants_expert_review: false, summary_useful: true, notes: "",
  });
  async function submit() {
    try {
      await submitFeedback({
        project_id: projectId,
        ...form,
        time_to_plan_minutes: form.time_to_plan_minutes === "" ? null : Number(form.time_to_plan_minutes),
      });
      toast.success("Thank you — recorded to the private pilot dataset");
      onOpenChange(false);
    } catch { toast.error("Could not submit"); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[color:var(--parchment-soft)]" data-testid="feedback-dialog">
        <DialogHeader><DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.8e5fe2999f3f"/></DialogTitle></DialogHeader>
        <div className="space-y-3 text-sm">
          <div><Label><LocalText id="ui.4d66354d7173"/></Label>
            <Input type="number" value={form.time_to_plan_minutes} onChange={e => setForm({ ...form, time_to_plan_minutes: e.target.value })} data-testid="feedback-time" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label><LocalText id="ui.d4a882590b49"/></Label>
              <Input type="number" min="1" max="5" value={form.clarity_before} onChange={e => setForm({ ...form, clarity_before: Number(e.target.value) })} data-testid="feedback-clarity-before" /></div>
            <div><Label><LocalText id="ui.cf52431257bc"/></Label>
              <Input type="number" min="1" max="5" value={form.clarity_after} onChange={e => setForm({ ...form, clarity_after: Number(e.target.value) })} data-testid="feedback-clarity-after" /></div>
          </div>
          <label className="flex items-center gap-2"><Checkbox checked={form.understands_next_actions} onCheckedChange={v => setForm({ ...form, understands_next_actions: !!v })} data-testid="feedback-understands" /><LocalText id="ui.da63f1a0037a"/></label>
          <label className="flex items-center gap-2"><Checkbox checked={form.summary_useful} onCheckedChange={v => setForm({ ...form, summary_useful: !!v })} data-testid="feedback-useful" /><LocalText id="ui.4b6b3608ccdc"/></label>
          <label className="flex items-center gap-2"><Checkbox checked={form.wants_expert_review} onCheckedChange={v => setForm({ ...form, wants_expert_review: !!v })} data-testid="feedback-wants-expert" /><LocalText id="ui.276bc9960a62"/></label>
          <div><Label><LocalText id="ui.808f1ef10e75"/></Label>
            <Textarea value={form.unanswered_questions} onChange={e => setForm({ ...form, unanswered_questions: e.target.value })} data-testid="feedback-unanswered" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onOpenChange(false)}><LocalText id="ui.77dfd2135f4d"/></Button>
          <Button className="eden-btn-primary rounded-full" onClick={submit} data-testid="feedback-submit-btn"><LocalText id="ui.1da0e7ee0e6d"/></Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ExpertDialog({ open, onOpenChange, projectId }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  async function submit() {
    try {
      await requestExpert({ project_id: projectId, ...form });
      toast.success("Expert review requested — Awakening Eden will follow up");
      onOpenChange(false);
    } catch { toast.error("Could not send"); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[color:var(--parchment-soft)]" data-testid="expert-dialog">
        <DialogHeader><DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.f915eb7e8f7a"/></DialogTitle></DialogHeader>
        <div className="space-y-3 text-sm">
          <div><Label><LocalText id="ui.ab42293e29e1"/></Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} data-testid="expert-name" /></div>
          <div><Label><LocalText id="ui.5c10b588a954"/></Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} data-testid="expert-email" /></div>
          <div><Label><LocalText id="ui.6c31888a5547"/></Label><Textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} data-testid="expert-message" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onOpenChange(false)}><LocalText id="ui.77dfd2135f4d"/></Button>
          <Button className="eden-btn-primary rounded-full" onClick={submit} data-testid="expert-submit-btn"><LocalText id="ui.a89d64179469"/></Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
