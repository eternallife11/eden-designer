import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import {
  listProjects, readRegistry, forgetProject, clearAllDeviceData, privateLink, exportProject, importProject, readDraft,
} from "@/lib/api";
import { downloadProjectFile, readProjectFile } from "@/lib/projectFile";

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const fileInput = useRef(null);

  async function load() {
    setLoading(true); setOffline(false);
    try { setProjects(await listProjects()); }
    catch {
      setOffline(true);
      setProjects(Object.entries(readRegistry()).map(([id, v]) => ({ id, name: v.name, updated_at: null })));
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function copyLink(id) {
    const link = privateLink(id);
    try { await navigator.clipboard.writeText(link); toast.success("Private link copied. Anyone with it can open and edit this project."); }
    catch { window.prompt("Copy this private link. Anyone with it can open and edit the project:", link); }
  }
  async function doExport(p) {
    try { downloadProjectFile(await exportProject(p.id), p.name); toast.success("Project file downloaded. Keep it private: it holds your notes and photos."); }
    catch { toast.error("Could not export right now."); }
  }
  function forget(p) {
    if (!window.confirm(`Remove "${p.name}" from this device? The saved project is not deleted, but you will need its private link or an exported file to open it again.`)) return;
    forgetProject(p.id); load();
  }
  function clearDevice() {
    if (!window.confirm("Remove all Eden Designer data from this browser (project list, private links, cached copies and unsaved drafts)? Saved projects are not deleted, but you will need their private links or exported files to open them again.")) return;
    const n = clearAllDeviceData(); toast.success(`Cleared ${n} item(s) from this device.`); load();
  }
  async function onImport(e) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    try { const p = await importProject(await readProjectFile(file)); toast.success("Imported as a new private project."); navigate(`/project/${p.id}/workspace`); }
    catch (err) { toast.error(err?.response?.data?.detail || err?.message || "That file could not be imported."); }
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="max-w-4xl mx-auto px-5 py-10">
        <h1 className="serif text-3xl text-[color:var(--forest-dark)]">Your projects on this device</h1>
        <p className="text-sm text-[color:var(--ink-soft)] mt-1 max-w-2xl">Each project is private and opens with its own private link, kept in this browser. This is not an account: if you clear this browser or change device, use a saved private link or an exported project file to open it again.</p>
        {offline && <p className="mt-3 text-sm text-[color:var(--terracotta)]">Could not reach the server; showing the names remembered on this device.</p>}
        <div className="mt-6 flex flex-col gap-3" data-testid="projects-list">
          {loading && <div className="text-sm text-[color:var(--ink-soft)]">Loading…</div>}
          {!loading && projects.length === 0 && (
            <div className="parchment-card rounded-2xl p-6 text-sm">
              No projects on this device yet. <Link to="/" className="underline text-[color:var(--forest)]">Begin one</Link>, open a private link, or import a project file below.
            </div>
          )}
          {projects.map(p => (
            <div key={p.id} data-testid={`project-item-${p.id}`} className="parchment-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link to={`/project/${p.id}/workspace`} className="serif text-xl text-[color:var(--forest-dark)] underline-offset-4 hover:underline">{p.name}</Link>
                <div className="text-xs text-[color:var(--ink-soft)] mt-1">{p.updated_at ? `Updated ${new Date(p.updated_at).toLocaleString()}` : "Not checked with the server"}{readDraft(p.id) ? " · unsaved changes on this device" : ""}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="eden-btn-ghost rounded-full text-xs min-h-[40px]" onClick={() => copyLink(p.id)} data-testid={`project-link-${p.id}`}>Copy private link</Button>
                <Button variant="outline" className="eden-btn-ghost rounded-full text-xs min-h-[40px]" onClick={() => doExport(p)} data-testid={`project-export-${p.id}`}>Export file</Button>
                <Button variant="outline" className="eden-btn-ghost rounded-full text-xs min-h-[40px]" onClick={() => forget(p)}>Remove from device</Button>
              </div>
            </div>
          ))}
        </div>
        <section className="mt-8 parchment-card rounded-2xl p-5 text-sm">
          <h2 className="serif text-xl text-[color:var(--forest-dark)]">Files and this device</h2>
          <p className="mt-1 text-[color:var(--ink-soft)]">An exported project file is your own portable copy, including notes and photos. It contains no access token. Importing it creates a new private project.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button className="eden-btn-primary rounded-full min-h-[44px]" onClick={() => fileInput.current?.click()} data-testid="project-import">Import a project file</Button>
            <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={onImport} data-testid="project-import-input" />
            <Button variant="outline" className="eden-btn-ghost rounded-full min-h-[44px]" onClick={clearDevice} data-testid="clear-device">Clear Eden data from this browser</Button>
          </div>
        </section>
        <p className="mt-6 text-xs text-[color:var(--ink-soft)]" data-testid="app-version">Version: {process.env.REACT_APP_EDEN_VERSION || "unlabelled build (not from the review script)"}</p>
      </section>
    </div>
  );
}
