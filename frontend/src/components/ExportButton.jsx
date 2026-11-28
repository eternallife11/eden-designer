import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { exportProjectFile, readDraft } from "@/lib/api";
import { downloadProjectFile } from "@/lib/projectFile";
import { useI18n } from "@/i18n";

/**
 * Export a project file. If this device holds unsaved changes the user chooses explicitly whether the file contains
 * the saved server version only, or also the unsaved changes. Nothing is left out silently.
 */
export function ExportButton({ projectId, name, className = "", testId = "export-project-btn", label }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(includeDraft) {
    setBusy(true);
    try {
      const { file, includedDraft, fromDevice } = await exportProjectFile(projectId, { includeDraft });
      downloadProjectFile(file, name || file.project?.name);
      toast.success(includedDraft ? t("export.done.withDraft") : t("export.done.saved"));
      if (fromDevice) toast.message(t("export.fromDevice"));
      setOpen(false);
    } catch { toast.error(t("export.failed")); }
    finally { setBusy(false); }
  }
  const click = () => (readDraft(projectId) ? setOpen(true) : run(false));

  return (
    <>
      <button type="button" onClick={click} disabled={busy} className={className} data-testid={testId}>{label || t("export.btn")}</button>
      <Dialog open={open} onOpenChange={(o) => { if (!busy) setOpen(o); }}>
        <DialogContent data-testid="export-dialog">
          <DialogHeader>
            <DialogTitle>{t("export.dialog.title")}</DialogTitle>
            <DialogDescription>{t("export.dialog.body")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2 flex-wrap">
            <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" disabled={busy} onClick={() => setOpen(false)}>{t("common.cancel")}</button>
            <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" disabled={busy} onClick={() => run(false)} data-testid="export-choice-saved">{t("export.choice.saved")}</button>
            <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" disabled={busy} onClick={() => run(true)} data-testid="export-choice-draft">{t("export.choice.withDraft")}</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
