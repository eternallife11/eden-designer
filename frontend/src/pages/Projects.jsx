import { useEffect, useRef, useState } from "react";
import { askConfirm } from "@/lib/confirm";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { ExportButton } from "@/components/ExportButton";
import { StorageExplainer } from "@/components/StorageExplainer";
import { usePrivateLink } from "@/components/PrivateLink";
import {
  listProjectsWithAccess, readRegistry, forgetProject, clearAllDeviceData, importProject, readDraft, rememberProject, parsePrivateLinkInput,
} from "@/lib/api";
import { ImportFileError, readProjectFile } from "@/lib/projectFile";
import { useI18n } from "@/i18n";

function AccessProblem({ project, onFixed }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  function useLink() {
    const link = parsePrivateLinkInput(text);
    if (!link) { setError(t("openProject.paste.invalid")); return; }
    rememberProject(link.id, link.token, project.name);
    setError(""); setText(""); onFixed();
  }
  return (
    <div className="mt-3 rounded-xl border border-[color:var(--terracotta)]/40 bg-[#fbf1e4] p-3 text-sm" data-testid={`project-access-${project.id}`}>
      <strong>{t("projects.access.title")}</strong>
      <p className="mt-1">{t("projects.access.body")}</p>
      <div className="mt-2 flex flex-wrap gap-2 items-center">
        <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" onClick={onFixed} data-testid={`project-access-retry-${project.id}`}>{t("projects.access.retry")}</button>
        <label className="flex-1 min-w-[12rem] text-xs">{t("openProject.paste.label")}
          <input value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] bg-white px-3 py-2 text-sm" data-testid={`project-access-paste-${project.id}`} aria-invalid={!!error} />
        </label>
        <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" onClick={useLink}>{t("openProject.paste.btn")}</button>
      </div>
      {error && <p className="mt-1 text-[color:var(--terracotta)]" role="status">{error}</p>}
    </div>
  );
}

export default function Projects() {
  const { t, fmtD } = useI18n();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [unconfirmed, setUnconfirmed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const fileInput = useRef(null);
  const { copyPrivateLink, linkDialog } = usePrivateLink();

  async function load() {
    setLoading(true); setOffline(false);
    try { const r = await listProjectsWithAccess(); setProjects(r.found); setUnconfirmed(r.unconfirmed); }
    catch {
      setOffline(true); setUnconfirmed([]);
      setProjects(Object.entries(readRegistry()).map(([id, v]) => ({ id, name: v.name, updated_at: null })));
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function forget(p) {
    if (!(await askConfirm(t("projects.removeConfirm", { name: p.name })))) return;
    forgetProject(p.id); load();
  }
  async function clearDevice() {
    if (!(await askConfirm(t("projects.clearConfirm")))) return;
    const n = clearAllDeviceData(); toast.success(t("projects.cleared", { n })); load();
  }
  async function onImport(e) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    try { const p = await importProject(await readProjectFile(file)); toast.success(t("projects.imported")); navigate(`/project/${p.id}/workspace`); }
    catch (err) {
      const status = err?.response?.status;
      toast.error(err instanceof ImportFileError ? t(`import.${err.code}`, err.params) : status === 413 ? t("import.tooLargeServer") : status === 422 ? t("import.rejected") : t("projects.importFailed"));
    }
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="max-w-4xl mx-auto px-5 py-10">
        <h1 className="serif text-3xl text-[color:var(--forest-dark)]">{t("projects.title")}</h1>
        <p className="text-sm text-[color:var(--ink-soft)] mt-1 max-w-2xl">{t("projects.intro")}</p>
        {offline && <p className="mt-3 text-sm text-[color:var(--terracotta)]" role="status">{t("projects.offline")}</p>}
        <div className="mt-6 flex flex-col gap-3" data-testid="projects-list">
          {loading && <div className="text-sm text-[color:var(--ink-soft)]">{t("common.loading")}</div>}
          {!loading && projects.length === 0 && unconfirmed.length === 0 && (
            <div className="parchment-card rounded-2xl p-6 text-sm">
              {t("projects.empty")} <Link to="/" className="underline text-[color:var(--forest)]">{t("projects.empty.begin")}</Link>. {t("projects.empty.hint")}
            </div>
          )}
          {projects.map(p => (
            <div key={p.id} data-testid={`project-item-${p.id}`} className="parchment-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link to={`/project/${p.id}/workspace`} className="serif text-xl text-[color:var(--forest-dark)] underline-offset-4 hover:underline">{p.name}</Link>
                <div className="text-xs text-[color:var(--ink-soft)] mt-1">{p.updated_at ? t("projects.updated", { when: fmtD(p.updated_at) }) : t("projects.notChecked")}{readDraft(p.id) ? ` · ${t("projects.unsavedOnDevice")}` : ""}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="eden-btn-ghost rounded-full text-xs min-h-[40px]" onClick={() => copyPrivateLink(p.id)} data-testid={`project-link-${p.id}`}>{t("projects.copyLink")}</Button>
                <ExportButton projectId={p.id} name={p.name} label={t("projects.export")} testId={`project-export-${p.id}`} className="eden-btn-ghost rounded-full text-xs min-h-[40px] px-4 border border-[color:var(--stone-dark)]" />
                <Button variant="outline" className="eden-btn-ghost rounded-full text-xs min-h-[40px]" onClick={() => forget(p)}>{t("projects.remove")}</Button>
              </div>
            </div>
          ))}
          {unconfirmed.map(p => (
            <div key={p.id} className="parchment-card rounded-2xl p-4" data-testid={`project-item-${p.id}`}>
              <div className="serif text-xl text-[color:var(--forest-dark)]">{p.name || p.id}</div>
              <AccessProblem project={p} onFixed={load} />
              <div className="mt-2"><Button variant="outline" className="eden-btn-ghost rounded-full text-xs min-h-[40px]" onClick={() => forget(p)}>{t("projects.remove")}</Button></div>
            </div>
          ))}
        </div>
        <StorageExplainer className="mt-8" />
        <section className="mt-6 parchment-card rounded-2xl p-5 text-sm">
          <h2 className="serif text-xl text-[color:var(--forest-dark)]">{t("projects.files.title")}</h2>
          <p className="mt-1 text-[color:var(--ink-soft)]">{t("projects.files.body")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button className="eden-btn-primary rounded-full min-h-[44px]" onClick={() => fileInput.current?.click()} data-testid="project-import">{t("projects.import")}</Button>
            <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={onImport} data-testid="project-import-input" />
            <Button variant="outline" className="eden-btn-ghost rounded-full min-h-[44px]" onClick={clearDevice} data-testid="clear-device">{t("projects.clearDevice")}</Button>
          </div>
        </section>
        <p className="mt-6 text-xs text-[color:var(--ink-soft)]" data-testid="app-version">{t("projects.version", { version: process.env.REACT_APP_EDEN_VERSION || t("projects.versionUnlabelled") })}</p>
        {linkDialog}
      </section>
    </div>
  );
}
