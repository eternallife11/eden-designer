import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProject } from "@/lib/api";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
import { PROJECT_TYPES, QUICK_GOALS, START_MODES } from "@/data/quickStart";
import { toast } from "sonner";

const MAX_DIM = 1600;
const MAX_URL_LEN = 1200 * 1024; // ~1.2MB measured on the data URL string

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

async function processUnderlay(file) {
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) throw new Error("unsupported");
  const bitmap = await loadImage(file);
  const bw = bitmap.width || bitmap.naturalWidth;
  const bh = bitmap.height || bitmap.naturalHeight;
  const scale = Math.min(1, MAX_DIM / Math.max(bw, bh));
  const w = Math.max(1, Math.round(bw * scale));
  const h = Math.max(1, Math.round(bh * scale));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.getContext("2d").drawImage(bitmap, 0, 0, w, h);
  let q = 0.85;
  let url = c.toDataURL("image/jpeg", q);
  while (url.length > MAX_URL_LEN && q > 0.35) { q -= 0.1; url = c.toDataURL("image/jpeg", q); }
  if (url.length > MAX_URL_LEN) throw new Error("oversized");
  return { name: file.name, dataUrl: url, visible: true, opacity: 0.6 };
}

export default function QuickStart() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [goals, setGoals] = useState([]);
  const [startMode, setStartMode] = useState("blank");
  const [underlay, setUnderlay] = useState(null);
  const [busy, setBusy] = useState(false);

  function toggleGoal(id) {
    setGoals(prev => {
      if (prev.includes(id)) return prev.filter(g => g !== id);
      if (prev.length >= 3) { toast.message("Choose up to three goals for this first plan."); return prev; }
      return [...prev, id];
    });
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const processed = await processUnderlay(file);
      setUnderlay(processed);
      toast.success("Underlay ready — stored privately in this project");
    } catch (err) {
      setUnderlay(null);
      e.target.value = "";
      toast.error(err.message === "unsupported"
        ? "That file type is not supported. Please choose a PNG, JPG or WebP image."
        : "That image is still too large after resizing. Please try a smaller or simpler image.");
    }
  }

  async function begin() {
    if (!type) { toast.error("Choose a project type first"); return; }
    if (startMode === "underlay" && !underlay) { toast.error("Choose an image, or switch to a different start mode"); return; }
    setBusy(true);
    const quick = { type, goals, startMode };
    try {
      let p;
      if (startMode === "sample") {
        p = await createProject({
          name: name || PORTUGAL_DEMO.name, pathway: "guided",
          state: { ...PORTUGAL_DEMO, quick, canvas: { ...PORTUGAL_DEMO.canvas, features: [...PORTUGAL_DEMO.canvas.features] } },
        });
        nav(`/project/${p.id}/workspace`);
      } else if (startMode === "guided") {
        p = await createProject({ name: name || "Untitled Land", pathway: "guided", state: { quick } });
        nav(`/project/${p.id}/intake`);
      } else {
        const state = { quick, canvas: { features: [] } };
        if (startMode === "underlay" && underlay) state.canvas.underlay = underlay;
        p = await createProject({ name: name || "Untitled Land", pathway: "canvas", state });
        nav(`/project/${p.id}/workspace`);
      }
      toast.success("Quick project created");
    } catch {
      toast.error("Could not create project. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="max-w-3xl mx-auto px-5 py-10">
        <div className="parchment-card rounded-2xl p-6 enter">
          <span className="chip mb-3">about five minutes</span>
          <h1 className="serif text-3xl text-[color:var(--forest-dark)]">Quick project</h1>
          <p className="text-sm text-[color:var(--ink-soft)] mt-1">
            Three choices and you are inside an editable canvas with a calm "Make it real" deck. Nothing here is final — everything stays editable.
          </p>

          <div className="mt-6">
            <Label htmlFor="quick-name" className="text-sm">Project name <span className="text-[color:var(--ink-soft)]">(optional)</span></Label>
            <Input id="quick-name" data-testid="quick-name-input" value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. The field below the oak" className="mt-1 bg-white/60" />
          </div>

          <div className="mt-6">
            <Label className="text-sm">Project type</Label>
            <div className="grid sm:grid-cols-2 gap-2 mt-2" role="radiogroup" aria-label="Project type">
              {PROJECT_TYPES.map(t => (
                <button key={t.id} onClick={() => setType(t.id)} data-testid={`quick-type-${t.id}-btn`}
                  aria-pressed={type === t.id}
                  className={`text-left text-sm px-4 py-3 rounded-xl border transition-colors ${type === t.id ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <Label className="text-sm">Up to three goals <span className="text-[color:var(--ink-soft)]">({goals.length}/3)</span></Label>
            <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="Goals">
              {QUICK_GOALS.map(g => (
                <button key={g.id} onClick={() => toggleGoal(g.id)} data-testid={`quick-goal-${g.id}-btn`}
                  aria-pressed={goals.includes(g.id)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${goals.includes(g.id) ? "bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]" : "eden-btn-ghost"}`}>
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <Label className="text-sm">How do you want to start?</Label>
            <div className="grid sm:grid-cols-2 gap-2 mt-2" role="radiogroup" aria-label="Start mode">
              {START_MODES.map(m => (
                <button key={m.id} onClick={() => setStartMode(m.id)} data-testid={`quick-start-${m.id}-btn`}
                  aria-pressed={startMode === m.id}
                  className={`text-left px-4 py-3 rounded-xl border transition-colors ${startMode === m.id ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>
                  <div className="text-sm font-medium">{m.label}</div>
                  <div className={`text-xs mt-1 ${startMode === m.id ? "text-white/80" : "text-[color:var(--ink-soft)]"}`}>{m.desc}</div>
                </button>
              ))}
              <div className="text-left px-4 py-3 rounded-xl border border-dashed border-[color:var(--stone-dark)] opacity-60"
                data-testid="quick-start-pdf-disabled" aria-disabled="true">
                <div className="text-sm font-medium text-[color:var(--ink-soft)]">PDF underlay — later</div>
                <div className="text-xs mt-1 text-[color:var(--ink-soft)]">Not available in this build. Export your PDF page as an image and use the image underlay instead.</div>
              </div>
            </div>
          </div>

          {startMode === "underlay" && (
            <div className="mt-4 parchment-card rounded-xl p-4">
              <Label htmlFor="quick-underlay" className="text-sm">Choose a PNG, JPG or WebP image</Label>
              <input id="quick-underlay" data-testid="quick-underlay-input" type="file" accept="image/png,image/jpeg,image/webp"
                onChange={onFile} className="mt-2 text-xs block w-full" />
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">
                Processed in your browser and saved inside this private project. It is not sent to a third-party image service.
                It is a private approximate visual reference — not surveyed.
              </p>
              {underlay && <div className="chip mt-2" data-testid="quick-underlay-ready">Underlay ready: {underlay.name}</div>}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <Button onClick={begin} disabled={busy} className="eden-btn-primary rounded-full px-6" data-testid="quick-begin-btn">
              {startMode === "guided" ? "Begin guided questions →" : "Open my canvas →"}
            </Button>
            <Link to="/" className="text-xs underline text-[color:var(--ink-soft)]" data-testid="quick-back-link">← Back to doorways</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
