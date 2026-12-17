import { useEffect, useRef, useState } from "react";
import { useTips } from "@/components/onboarding/TipsContext";
import { useI18n } from "@/i18n";
import { Link, useNavigate } from "react-router-dom";
import { createProject, listProjectsWithAccess } from "@/lib/api";
import { withSavedPlace } from "@/lib/place";

export default function DesignEntry() {
  const {t} = useI18n();
  const tips = useTips();
  const nav = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState(false);
  const run = async () => {
    if (started.current) return;
    if (!tips.track) tips.setTrack("food_forest");
    started.current = true; setError(false);
    try {
      const { found, unconfirmed } = await listProjectsWithAccess();
      if (!found.length && unconfirmed.length) throw new Error("Projects could not be confirmed");
      const latest = [...found].sort ( (a, b) => String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || "")) )[0];
      const project = latest || await createProject({ name: t("st.untitled"), pathway: "canvas", state: withSavedPlace({}) });
      nav(`/project/${project.id}/studio`, { replace: true });
    } catch { started.current = false; setError(true); }
  };
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <main className="max-w-xl mx-auto p-8" role="status">{error ? <><p>{t("st.openError")} <Link className="underline" to="/projects">{t("nav.projects")}</Link></p><button className="eden-btn-primary rounded-full px-5 py-3 mt-4" onClick={run}>{t("st.retry")}</button></> : <p>{t("st.opening")}</p>}</main>;
}
