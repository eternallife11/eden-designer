import { useEffect, useRef, useState } from "react";
import { useTips } from "@/components/onboarding/TipsContext";
import { useI18n } from "@/i18n";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { createProject, listProjectsWithAccess } from "@/lib/api";
import { withSavedPlace } from "@/lib/place";
import { emptyDesign } from "@/design/model";
import { FOCUSES } from "@/design/quickStart";

// /design opens the latest project in the studio (or a new one).
// /design?new=1&focus=permaculture|water always starts a new design with the quick start open.
export default function DesignEntry() {
  const {t} = useI18n();
  const tips = useTips();
  const nav = useNavigate();
  const [search] = useSearchParams();
  const started = useRef(false);
  const [error, setError] = useState(false);
  const run = async () => {
    if (started.current) return;
    const fresh = search.get("new") === "1";
    const focus = FOCUSES.includes(search.get("focus")) ? search.get("focus") : null;
    if (focus) tips.setTrack(focus === "water" ? "water" : "food_forest");
    else if (!tips.track) tips.setTrack("food_forest");
    started.current = true; setError(false);
    try {
      let project = null;
      if (!fresh) {
        const { found, unconfirmed } = await listProjectsWithAccess();
        if (!found.length && unconfirmed.length) throw new Error("Projects could not be confirmed");
        project = [...found].sort ( (a, b) => String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || "")) )[0];
      }
      if (!project) project = await createProject({ name: t("st.untitled"), pathway: "canvas", state: withSavedPlace(focus ? { design: { ...emptyDesign(), focus } } : {}) });
      nav(`/project/${project.id}/studio${fresh ? "?qs=1" : ""}`, { replace: true });
    } catch { started.current = false; setError(true); }
  };
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <main className="max-w-xl mx-auto p-8" role="status">{error ? <><p>{t("st.openError")} <Link className="underline" to="/projects">{t("nav.projects")}</Link></p><button className="eden-btn-primary rounded-full px-5 py-3 mt-4" onClick={run}>{t("st.retry")}</button></> : <p>{t("st.opening")}</p>}</main>;
}
