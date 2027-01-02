import { useEffect, useState } from "react";
import { askConfirm } from "@/lib/confirm";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { readDraft, draftWhere, restoreDraft, discardDraft, getProject, exportProjectFile } from "@/lib/api";
import { downloadProjectFile } from "@/lib/projectFile";
import { useI18n } from "@/i18n";

/** Shown on any project page when edits have not reached the saved project, with an honest account of where they are. */
export function DraftBanner({ projectId }) {
  const { t, fmtD } = useI18n();
  const [draft, setDraft] = useState(() => readDraft(projectId));
  const [where, setWhere] = useState(() => draftWhere(projectId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [serverInfo, setServerInfo] = useState(null);

  useEffect(() => {
    const refresh = (e) => { if (!e?.detail?.id || e.detail.id === projectId) { setDraft(readDraft(projectId)); setWhere(draftWhere(projectId)); } };
    refresh();
    window.addEventListener("eden-draft-change", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("eden-draft-change", refresh); window.removeEventListener("storage", refresh); };
  }, [projectId]);

  if (!draft) return null;
  const sectionKeys = [...new Set([...Object.keys(draft.set || {}), ...(draft.unset || [])])];
  const sections = sectionKeys.map(k => (t.has(`section.${k}`) ? t(`section.${k}`) : k)).join(", ");
  const when = draft.savedAt ? fmtD(draft.savedAt) : "—";
  const reason = draft.reason;
  const variant = reason === "conflict" ? "conflict" : reason === "access" ? "access" : where === "memory" ? "memory" : "device";

  async function saveNow() {
    setBusy(true); setError("");
    try { await restoreDraft(projectId); window.location.reload(); }
    catch (err) {
      setError(err?.name === "ConflictError" ? t("draft.error.conflictAgain") : t("draft.error.stillCannot"));
      setBusy(false);
    }
  }
  async function openReview() {
    setError(""); setConfirmOpen(true);
    try { setServerInfo(await getProject(projectId)); } catch { setServerInfo(null); }
  }
  async function replaceWithMine() {
    setBusy(true); setError("");
    try { await restoreDraft(projectId, { overwrite: true }); window.location.reload(); }
    catch (err) { setError(err?.name === "ConflictError" ? t("draft.error.conflictAgain") : t("draft.error.stillCannot")); setBusy(false); }
  }
  async function downloadSaved() {
    try { const { file } = await exportProjectFile(projectId); downloadProjectFile(file, file.project?.name); toast.success(t("draft.downloaded")); }
    catch { toast.error(t("export.failed")); }
  }
  async function downloadMine() {
    try {
      const { file } = await exportProjectFile(projectId, { includeDraft: true });
      downloadProjectFile(file, file.project?.name); toast.success(t("draft.downloaded"));
    } catch { toast.error(t("export.failed")); }
  }
  async function useSaved() {
    if (!(await askConfirm(t("draft.discardConfirm")))) return;
    discardDraft(projectId); window.location.reload();
  }

  const primary = variant === "conflict"
    ? <button type="button" disabled={busy} onClick={openReview} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="draft-keep-mine">{t("draft.btn.review")}</button>
    : <button type="button" disabled={busy} onClick={saveNow} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="draft-keep-mine">{busy ? t("common.saving") : t("draft.btn.saveNow")}</button>;

  return (
    <div role="alert" data-testid="draft-banner" data-variant={variant} className="print:hidden border-b border-[color:var(--terracotta)]/40 bg-[#fbf1e4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 py-3 flex flex-wrap items-center gap-3 text-sm">
        <div className="flex-1 min-w-[16rem]">
          <strong>{t(`draft.${variant}.title`)}</strong>{" "}
          <span>{t(`draft.${variant}.body`, { sections, when })}</span>
          {error && <div className="text-[color:var(--terracotta)] mt-1" role="status">{error}</div>}
        </div>
        {primary}
        <button type="button" disabled={busy} onClick={downloadMine} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" data-testid="draft-download">{t("draft.btn.download")}</button>
        <button type="button" disabled={busy} onClick={useSaved} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" data-testid="draft-discard">{variant === "conflict" ? t("draft.btn.useSaved") : t("draft.btn.discard")}</button>
      </div>

      <Dialog open={confirmOpen} onOpenChange={(open) => { if (!busy) setConfirmOpen(open); }}>
        <DialogContent data-testid="draft-confirm">
          <DialogHeader>
            <DialogTitle>{t("draft.confirm.title")}</DialogTitle>
            <DialogDescription>{t("draft.confirm.body", { sections, when: serverInfo?.updated_at ? fmtD(serverInfo.updated_at) : "—" })}</DialogDescription>
          </DialogHeader>
          {error && <p className="text-sm text-[color:var(--terracotta)]" role="status">{error}</p>}
          <DialogFooter className="gap-2 sm:gap-2 flex-wrap">
            <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" onClick={downloadSaved} data-testid="draft-confirm-download">{t("draft.confirm.downloadFirst")}</button>
            <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" disabled={busy} onClick={() => setConfirmOpen(false)} data-testid="draft-confirm-back">{t("draft.confirm.back")}</button>
            <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" disabled={busy} onClick={replaceWithMine} data-testid="draft-confirm-replace">{busy ? t("common.saving") : t("draft.confirm.replace")}</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
