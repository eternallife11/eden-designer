import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { OBS_TYPES, OBS_TYPE_MAP, newObservation, statusLine, todayISO } from "@/data/observations";
import { toast } from "sonner";

const MAX_DIM = 900;
const MAX_DATA_URL = 420 * 1024;

const QUICK_TYPES = ["existing_tree", "runoff", "soil_note", "erosion", "habitat", "biomass_resource", "problem", "opportunity", "idea"];

async function loadImage(file) {
  if (window.createImageBitmap) return createImageBitmap(file);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("unsupported")); };
    img.src = url;
  });
}

async function compressPhoto(file) {
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) throw new Error("unsupported");
  const img = await loadImage(file);
  const bw = img.width || img.naturalWidth;
  const bh = img.height || img.naturalHeight;
  const scale = Math.min(1, MAX_DIM / Math.max(bw, bh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bw * scale));
  canvas.height = Math.max(1, Math.round(bh * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  let quality = 0.72;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > MAX_DATA_URL && quality > 0.35) {
    quality -= 0.08;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  if (dataUrl.length > MAX_DATA_URL) throw new Error("oversized");
  return dataUrl;
}

function markerPoint(index) {
  return { cx: 115 + ((index * 83) % 550), cy: 115 + ((index * 59) % 275) };
}

export default function FieldMode() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [obsType, setObsType] = useState("existing_tree");
  const [status, setStatus] = useState("seen");
  const [note, setNote] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [photoName, setPhotoName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id); setProject(p); setState(p.state || {}); cacheProject(p);
      } catch {
        const c = readCache(id); if (c) { setProject(c); setState(c.state || {}); } else toast.error("Could not load project");
      }
    })();
  }, [id]);

  const observations = useMemo(() => (state?.canvas?.features || []).filter(f => f.type === "observation").slice().reverse(), [state]);

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressPhoto(file);
      setPhotoDataUrl(dataUrl); setPhotoName(file.name);
      toast.success("Field photo ready — compressed inside this private project");
    } catch (err) {
      e.target.value = ""; setPhotoDataUrl(null); setPhotoName("");
      toast.error(err.message === "unsupported" ? "Choose a JPG, PNG or WebP photo" : "Photo is still too large. Try a smaller image.");
    }
  }

  async function saveObservation() {
    if (!state) return;
    const features = state.canvas?.features || [];
    const point = markerPoint(observations.length);
    const obs = newObservation({ obsType, status, season: "not_recorded", date: todayISO(), note, photoDataUrl, photoName, ...point });
    const nextState = { ...state, canvas: { ...(state.canvas || {}), features: [...features, obs] } };
    setBusy(true); setState(nextState);
    try {
      const updated = await updateProject(id, { state: nextState });
      setProject(updated); cacheProject(updated);
      toast.success("Field observation saved");
      setNote(""); setPhotoDataUrl(null); setPhotoName(""); setStatus("seen");
    } catch { toast.error("Save failed — keep this screen open and try again"); }
    finally { setBusy(false); }
  }

  if (!project || !state) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  return (
    <div className="min-h-screen botanical-page-wash">
      <Nav project={project} />
      <main className="max-w-4xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="chip">Field mode · phone first</span>
            <h1 className="serif text-4xl text-[color:var(--forest-dark)] mt-2">Read the land while you walk it</h1>
            <p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-2xl">Capture what you actually see: trees, soil, water, problems, opportunities and ideas. Photos and notes are observations, never automatic measurements or professional conclusions.</p>
          </div>
          <Link to={`/project/${id}/workspace`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm self-start">Open canvas →</Link>
        </section>

        <section className="mt-6 botanical-card rounded-3xl p-4 sm:p-5">
          <div className="serif text-2xl text-[color:var(--forest-dark)]">New field note</div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {QUICK_TYPES.map(key => {
              const meta = OBS_TYPE_MAP[key];
              return (
                <button key={key} onClick={() => setObsType(key)} aria-pressed={obsType === key}
                  className={`text-left rounded-xl border p-3 min-h-[70px] ${obsType === key ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>
                  <div className="text-sm font-semibold">{meta.label}</div>
                  <div className={`text-[11px] mt-1 ${obsType === key ? "text-white/80" : "text-[color:var(--ink-soft)]"}`}>{meta.explanation}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2">
            <button onClick={() => setStatus("seen")} className={`text-xs px-4 py-2 rounded-full border ${status === "seen" ? "bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]" : "eden-btn-ghost"}`}>Seen on site</button>
            <button onClick={() => setStatus("needs_checking")} className={`text-xs px-4 py-2 rounded-full border ${status === "needs_checking" ? "bg-[color:var(--honey)] text-[color:var(--ink)] border-[color:var(--honey)]" : "eden-btn-ghost"}`}>Needs checking</button>
          </div>

          <div className="mt-4">
            <Label htmlFor="field-note">What did you notice?</Label>
            <Textarea id="field-note" rows={3} value={note} onChange={e => setNote(e.target.value)} className="mt-1 bg-white/60" placeholder="e.g. old olive with healthy new shoots; runoff line appears after heavy rain; pile of prunings available for biomass…" />
          </div>

          <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--stone-dark)] p-4 bg-white/35">
            <Label htmlFor="field-photo">Add a photo <span className="text-[color:var(--ink-soft)]">(optional)</span></Label>
            <input id="field-photo" type="file" accept="image/png,image/jpeg,image/webp" capture="environment" onChange={onPhoto} className="block w-full mt-2 text-xs" />
            <p className="text-[11px] text-[color:var(--ink-soft)] mt-2">Compressed in your browser and stored with this project. Avoid sensitive personal information in field photos.</p>
            {photoDataUrl && (
              <div className="mt-3 flex items-center gap-3">
                <img src={photoDataUrl} alt="Field observation preview" className="w-24 h-20 object-cover rounded-xl border border-[color:var(--stone-dark)]" />
                <button onClick={() => { setPhotoDataUrl(null); setPhotoName(""); }} className="text-xs underline text-[color:var(--terracotta)]">Remove photo</button>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-[color:var(--ink-soft)] max-w-lg">The marker gets a rough canvas position so it is visible immediately. Move it to the exact place on the Living Canvas later.</p>
            <Button disabled={busy} onClick={saveObservation} className="eden-btn-primary rounded-full px-5">{busy ? "Saving…" : "Save field note"}</Button>
          </div>
        </section>

        <section className="mt-8">
          <div className="divider-leaf mb-4"><span className="serif text-xl">Recent field notes</span></div>
          {observations.length === 0 ? (
            <div className="parchment-card rounded-2xl p-5 text-sm text-[color:var(--ink-soft)] italic">No observations yet. Start with one thing that is already alive.</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {observations.slice(0, 12).map(o => (
                <article key={o.id} className="parchment-card rounded-2xl overflow-hidden">
                  {o.photoDataUrl && <img src={o.photoDataUrl} alt="Field observation" className="w-full h-40 object-cover" />}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="serif text-xl text-[color:var(--forest-dark)]">{OBS_TYPE_MAP[o.obsType]?.label || o.obsType}</div>
                      <span className={`chip ${o.status === "needs_checking" ? "chip-warn" : ""}`}>{o.status === "needs_checking" ? "check" : "seen"}</span>
                    </div>
                    <div className="text-[11px] text-[color:var(--ink-soft)] mt-1">{statusLine(o)} · {o.date || "date not recorded"}</div>
                    {o.note && <p className="text-sm mt-2">{o.note}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
