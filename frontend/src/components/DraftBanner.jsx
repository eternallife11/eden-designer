import { useEffect, useState } from "react";
import { readDraft, restoreDraft, discardDraft } from "@/lib/api";

const SECTION_NAMES = {
  canvas: "Living Canvas", mapPlan: "Map", visualPlan: "Photo plan", intake: "Land story", contourRow: "Contour row",
  syntropicDesign: "Row sizing", plantPaletteSelections: "Plant choices", fieldNotes: "Field notes", foundations: "Foundations",
  quickAdviceInputs: "Quick advice", nextSteps: "Next steps",
};
export const sectionLabel = (k) => SECTION_NAMES[k] || k;

/** Shown on any project page when this device holds changes that have not reached the saved project. */
export function DraftBanner({ projectId }) {
  const [draft, setDraft] = useState(() => readDraft(projectId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = (e) => { if (!e?.detail?.id || e.detail.id === projectId) setDraft(readDraft(projectId)); };
    setDraft(readDraft(projectId));
    window.addEventListener("eden-draft-change", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("eden-draft-change", refresh); window.removeEventListener("storage", refresh); };
  }, [projectId]);

  if (!draft) return null;
  const sections = [...new Set([...(Object.keys(draft.set || {})), ...(draft.unset || [])])].map(sectionLabel);
  const when = draft.savedAt ? new Date(draft.savedAt).toLocaleString() : "recently";
  const conflict = draft.reason === "conflict";

  async function keepMine() {
    setBusy(true); setError("");
    try { await restoreDraft(projectId); window.location.reload(); }
    catch { setError("Still could not save. Your unsaved changes remain on this device; try again when you are online."); setBusy(false); }
  }
  function useSaved() {
    if (!window.confirm("Discard the unsaved changes kept on this device and use the saved project?")) return;
    discardDraft(projectId); window.location.reload();
  }

  return (
    <div role="alert" data-testid="draft-banner" className="print:hidden border-b border-[color:var(--terracotta)]/40 bg-[#fbf1e4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 py-3 flex flex-wrap items-center gap-3 text-sm">
        <div className="flex-1 min-w-[16rem]">
          <strong>{conflict ? "This project also changed somewhere else." : "Unsaved changes are kept on this device."}</strong>{" "}
          <span>{conflict
            ? `Your edits to ${sections.join(", ")} (${when}) were not saved because another tab or device saved the same part first.`
            : `Edits to ${sections.join(", ")} from ${when} have not reached your saved project yet.`}</span>
          {error && <div className="text-[color:var(--terracotta)] mt-1">{error}</div>}
        </div>
        <button type="button" disabled={busy} onClick={keepMine} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="draft-keep-mine">
          {busy ? "Saving…" : conflict ? "Keep my version" : "Save them now"}
        </button>
        <button type="button" disabled={busy} onClick={useSaved} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" data-testid="draft-discard">
          {conflict ? "Use the saved version" : "Discard them"}
        </button>
      </div>
    </div>
  );
}
