import { useEffect, useState } from "react";
import { toast } from "sonner";
import { exportProjectFile, getToken, isTokenPersisted, retryPersistToken } from "@/lib/api";
import { downloadProjectFile } from "@/lib/projectFile";
import { usePrivateLink } from "@/components/PrivateLink";
import { useI18n } from "@/i18n";

/** Shown when a project's access key could not be stored on this device: it works in this tab only. */
export function StorageIssueBanner({ projectId }) {
  const { t } = useI18n();
  const { copyPrivateLink, linkDialog } = usePrivateLink();
  const [persisted, setPersisted] = useState(() => isTokenPersisted(projectId));

  useEffect(() => {
    const refresh = () => setPersisted(isTokenPersisted(projectId));
    refresh();
    window.addEventListener("eden-storage-change", refresh);
    return () => window.removeEventListener("eden-storage-change", refresh);
  }, [projectId]);

  if (persisted || !getToken(projectId)) return null;

  async function download() {
    try { const { file } = await exportProjectFile(projectId); downloadProjectFile(file, file.project?.name); toast.success(t("draft.downloaded")); }
    catch { toast.error(t("export.failed")); }
  }
  function retry() {
    const ok = retryPersistToken(projectId);
    toast[ok ? "success" : "error"](ok ? t("storage.token.stored") : t("storage.token.stillFailing"));
  }

  return (
    <div role="alert" data-testid="storage-issue-banner" className="print:hidden border-b border-[color:var(--terracotta)]/40 bg-[#fbf1e4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 py-3 flex flex-wrap items-center gap-3 text-sm">
        <div className="flex-1 min-w-[16rem]"><strong>{t("storage.token.title")}</strong> <span>{t("storage.token.body")}</span></div>
        <button type="button" onClick={() => copyPrivateLink(projectId)} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="storage-copy-link">{t("common.copyLink")}</button>
        <button type="button" onClick={download} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" data-testid="storage-download">{t("common.download")}</button>
        <button type="button" onClick={retry} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" data-testid="storage-retry">{t("storage.token.retry")}</button>
      </div>
      {linkDialog}
    </div>
  );
}
