import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { getProject, parsePrivateLinkHash, parsePrivateLinkInput, rememberProject } from "@/lib/api";
import { useI18n } from "@/i18n";

/**
 * Opens a project from a private link (/open#p=ID&t=TOKEN). The fragment never reaches the server.
 * A refused key (401/403) is explained and can be retried or corrected; the project is never forgotten because of it.
 */
export default function OpenProject() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [link, setLink] = useState(() => parsePrivateLinkHash(window.location.hash));
  const [status, setStatus] = useState(() => (parsePrivateLinkHash(window.location.hash) ? "opening" : "incomplete"));
  const [paste, setPaste] = useState("");
  const [pasteError, setPasteError] = useState("");

  const open = useCallback(async (l) => {
    setStatus("opening");
    const persisted = rememberProject(l.id, l.token);
    try {
      const p = await getProject(l.id);
      rememberProject(p.id, l.token, p.name);
      // Clear the fragment only when the key is safely stored; otherwise it stays as the user's record of the link.
      if (persisted) window.history.replaceState(null, "", "/open");
      navigate(`/project/${p.id}/workspace`, { replace: true });
    } catch (err) {
      const code = err?.response?.status;
      setStatus(code === 401 || code === 403 ? "access" : "offline");
    }
  }, [navigate]);

  useEffect(() => { if (link) open(link); }, [link, open]);

  function useCorrected() {
    const l = parsePrivateLinkInput(paste);
    if (!l) { setPasteError(t("openProject.paste.invalid")); return; }
    setPasteError(""); setLink(l); setPaste("");
    if (link && l.id === link.id && l.token === link.token) open(l);
  }

  const message = status === "incomplete" ? t("openProject.incomplete") : status === "access" ? null : status === "offline" ? t("openProject.offline") : t("openProject.opening");
  return (
    <div className="min-h-screen"><Nav />
      <main className="max-w-2xl mx-auto px-5 py-10">
        {message && <p data-testid="open-project-status" role="status">{message}</p>}
        {status === "access" && (
          <div data-testid="open-project-access" role="alert">
            <h1 className="serif text-2xl text-[color:var(--forest-dark)]">{t("openProject.access.title")}</h1>
            <p className="mt-2 text-sm">{t("openProject.access.body")}</p>
          </div>
        )}
        {(status === "access" || status === "offline" || status === "incomplete") && (
          <div className="mt-4 flex flex-wrap gap-2 items-end">
            {link && <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" onClick={() => open(link)} data-testid="open-project-retry">{t("common.retry")}</button>}
            <label className="flex-1 min-w-[14rem] text-sm">{t("openProject.paste.label")}
              <input value={paste} onChange={(e) => setPaste(e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] bg-white px-3 py-3" data-testid="open-project-paste" aria-invalid={!!pasteError} />
            </label>
            <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" onClick={useCorrected} data-testid="open-project-paste-btn">{t("openProject.paste.btn")}</button>
          </div>
        )}
        {pasteError && <p className="mt-2 text-sm text-[color:var(--terracotta)]" role="status">{pasteError}</p>}
        <Link to="/projects" className="underline text-sm mt-6 inline-block">{t("openProject.toProjects")}</Link>
      </main>
    </div>
  );
}
