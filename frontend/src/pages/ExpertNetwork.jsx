import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getProject, requestExpert, cacheProject, readCache } from "@/lib/api";
import { EXPERTS, STATUS_META, matchExperts } from "@/data/experts";
import { toast } from "sonner";

function ExpertCard({ expert, projectId, onRequest }) {
  const status = STATUS_META[expert.status] || STATUS_META.directory;
  return (
    <article className="botanical-card rounded-3xl p-5" data-testid={`expert-${expert.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="serif text-2xl text-[color:var(--forest-dark)]">{expert.name}</div>
          <div className="text-xs text-[color:var(--ink-soft)] mt-1">{expert.location}</div>
        </div>
        <span className="text-[10px] rounded-full border px-2.5 py-1 whitespace-nowrap" style={{ color: status.tone, borderColor: `${status.tone}66`, background: `${status.tone}12` }}>{status.label}</span>
      </div>
      <p className="text-sm text-[color:var(--ink-soft)] mt-3">{expert.bio}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(expert.badges || []).slice(0, 7).map(b => <span key={b} className="chip text-[10px]">{b}</span>)}
      </div>
      <div className="mt-4">
        <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Specialisms</div>
        <p className="text-xs mt-1">{expert.specialisms.join(" · ")}</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[color:var(--ink-soft)]">
        <div><strong>Languages</strong><br />{expert.languages?.join(", ") || "Ask directly"}</div>
        <div><strong>Remote</strong><br />{expert.remote ? "Available" : "Local / on-site"}</div>
      </div>
      {expert.note && <p className="text-[11px] mt-3 rounded-xl bg-[color:var(--honey)]/10 border border-[color:var(--honey)]/40 p-2.5 text-[color:var(--ink-soft)]">{expert.note}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {expert.website && <a href={expert.website} target="_blank" rel="noreferrer" className="eden-btn-ghost rounded-full px-3 py-2 text-xs">Learn more</a>}
        <Button size="sm" onClick={() => onRequest(expert)} className="eden-btn-primary rounded-full">Request project review</Button>
      </div>
      {projectId && <div className="text-[10px] text-[color:var(--ink-soft)] mt-2">Your request can reference this Eden project without turning the directory into a marketplace.</div>}
    </article>
  );
}

export default function ExpertNetwork() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [expert, setExpert] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id); setProject(p); setState(p.state || {}); cacheProject(p);
      } catch {
        const c = readCache(id); if (c) { setProject(c); setState(c.state || {}); } else toast.error("Could not load project");
      }
    })();
  }, [id]);

  const location = useMemo(() => {
    const locate = state?.intake?.locate || {};
    return [locate.municipality, locate.region, locate.country, state?.quick?.location].filter(Boolean).join(", ");
  }, [state]);
  const matched = useMemo(() => matchExperts(location), [location]);

  async function sendRequest(e) {
    e.preventDefault();
    if (!expert) return;
    if (!form.email) { toast.error("Add an email so the practitioner can reply"); return; }
    setSending(true);
    try {
      await requestExpert({
        project_id: id,
        name: form.name,
        email: form.email,
        message: `[Requested expert: ${expert.name}] ${form.message || "Please review my Eden Designer project and contact me about suitable support."}`,
      });
      toast.success("Review request sent");
      setExpert(null); setForm({ name: "", email: "", message: "" });
    } catch { toast.error("Could not send the request right now"); }
    finally { setSending(false); }
  }

  if (!project || !state) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  const near = matched.near.length ? matched.near : EXPERTS.filter(e => e.country === "Portugal");
  const remote = matched.remote.filter(e => !near.some(n => n.id === e.id));

  return (
    <div className="min-h-screen botanical-page-wash">
      <Nav project={project} />
      <main className="max-w-6xl mx-auto px-5 py-8">
        <section className="max-w-3xl">
          <span className="chip">Human support · curated · transparent</span>
          <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3">Find regenerative help</h1>
          <p className="mt-3 text-[color:var(--ink-soft)]">
            Eden can help you prepare, design and ask better questions. A living landscape still benefits from experienced human eyes, especially when water, earthworks, fire, construction or complex implementation are involved.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="chip">Project · {project.name}</span>
            <span className="chip chip-water">Location · {location || "not confirmed"}</span>
            <Link to={`/project/${id}/workspace`} className="eden-btn-ghost rounded-full px-3 py-1.5 text-xs">Back to design</Link>
          </div>
        </section>

        <section className="mt-7 rounded-2xl p-4 border border-[color:var(--teal-water)]/30 bg-[color:var(--teal-water)]/8">
          <div className="serif text-xl text-[color:var(--forest-dark)]">What “verified” means here</div>
          <p className="text-sm text-[color:var(--ink-soft)] mt-1">
            “Verified Eden Network” means Awakening Eden has intentionally listed and reviewed the relationship/profile. It is not a government licence, engineering credential or guarantee of outcome. For regulated or safety-critical work, confirm the professional qualification required in your location.
          </p>
        </section>

        <section className="mt-9">
          <div className="divider-leaf mb-4"><span className="serif text-xl">Near your project</span></div>
          {near.length === 0 ? (
            <div className="parchment-card rounded-2xl p-5 text-sm text-[color:var(--ink-soft)]">No local listing is confirmed yet. Remote support is still available, and the directory can grow as practitioners are verified.</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">{near.map(e => <ExpertCard key={e.id} expert={e} projectId={id} onRequest={setExpert} />)}</div>
          )}
        </section>

        <section className="mt-9">
          <div className="divider-leaf mb-4"><span className="serif text-xl">Remote + wider network</span></div>
          <div className="grid md:grid-cols-2 gap-4">
            {(remote.length ? remote : EXPERTS.filter(e => e.remote && !near.some(n => n.id === e.id))).map(e => <ExpertCard key={e.id} expert={e} projectId={id} onRequest={setExpert} />)}
          </div>
        </section>

        <section className="mt-10 parchment-card rounded-3xl p-5">
          <div className="serif text-2xl text-[color:var(--forest-dark)]">The network grows with trust, not scraping</div>
          <p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-3xl">
            Future listings can include food-forest designers, syntropic practitioners, soil specialists, ecological restoration teams, natural builders and appropriately qualified water/earthworks professionals. Profiles should be added with permission, provenance and a clear verification state.
          </p>
        </section>
      </main>

      {expert && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Request expert review">
          <form onSubmit={sendRequest} className="w-full max-w-lg bg-[color:var(--parchment-soft)] rounded-3xl p-6 shadow-xl border border-[color:var(--stone-dark)]">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Ask {expert.name}</div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-1">A simple project-review request. No payment or marketplace is created here.</p>
            <div className="mt-4 space-y-3">
              <div><Label htmlFor="help-name">Your name</Label><Input id="help-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1 bg-white/60" /></div>
              <div><Label htmlFor="help-email">Email</Label><Input id="help-email" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="mt-1 bg-white/60" /></div>
              <div><Label htmlFor="help-message">What would you like help with?</Label><Textarea id="help-message" rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="mt-1 bg-white/60" placeholder="Food forest layout, syntropic row, orchard regeneration, water concepts, phasing…" /></div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setExpert(null)}>Cancel</Button>
              <Button disabled={sending} type="submit" className="eden-btn-primary rounded-full">{sending ? "Sending…" : "Send review request"}</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
