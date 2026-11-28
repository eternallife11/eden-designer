import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { privateLink } from "@/lib/api";
import { useI18n } from "@/i18n";

/** Copies a project's private link; if the clipboard is blocked, shows it in a dialog with a warning (no window.prompt). */
export function usePrivateLink() {
  const { t } = useI18n();
  const [link, setLink] = useState(null);

  async function copyPrivateLink(id) {
    const value = privateLink(id);
    if (!value) return false;
    try { await navigator.clipboard.writeText(value); toast.success(t("projects.linkCopied")); return true; }
    catch { setLink(value); return true; }
  }

  const linkDialog = (
    <Dialog open={!!link} onOpenChange={(open) => { if (!open) setLink(null); }}>
      <DialogContent data-testid="private-link-dialog">
        <DialogHeader>
          <DialogTitle>{t("projects.linkModal.title")}</DialogTitle>
          <DialogDescription>{t("projects.linkModal.body")}</DialogDescription>
        </DialogHeader>
        <input readOnly value={link || ""} aria-label={t("projects.linkModal.title")} onFocus={(e) => e.target.select()}
          className="w-full rounded-xl border border-[color:var(--stone-dark)] bg-white px-3 py-3 text-xs" data-testid="private-link-field" />
        <DialogFooter>
          <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" onClick={() => setLink(null)}>{t("common.close")}</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
  return { copyPrivateLink, linkDialog };
}
