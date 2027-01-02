import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { createProject } from "@/lib/api";
import { useT } from "@/i18n";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
import { LINKS } from "@/data/links";
import { toast } from "sonner";
import { withSavedPlace } from "@/lib/place";

export default function Welcome() {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  async function begin(demo) {
    setBusy(true);
    try {
      const p = await createProject(demo ? { name: PORTUGAL_DEMO.name, pathway: "guided", state: PORTUGAL_DEMO } : { name: "Untitled Land", pathway: "guided", state: withSavedPlace({}) });
      nav(`/project/${p.id}/${demo ? "workspace" : "intake"}`);
    } catch { toast.error(t("welcome.error")); setBusy(false); }
  }
  return <div className="min-h-screen botanical-page-wash"><Nav /><main className="max-w-3xl mx-auto px-5 py-10">
    <div className="parchment-card rounded-3xl p-5 sm:p-8">
      <h1 className="serif text-4xl text-[color:var(--forest-dark)]">{t("welcome.title")}</h1>
      <p className="mt-4">{t("welcome.intro")}</p>
      <ol className="list-decimal pl-6 mt-4 space-y-2"><li>{t("welcome.q1")}</li><li>{t("welcome.q2")}</li><li>{t("welcome.q3")}</li></ol>
      <p className="mt-5">{t("welcome.observe")}</p>
      <div className="flex flex-wrap gap-3 mt-6">
        <button disabled={busy} onClick={() => begin(true)} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]">{t("welcome.demo")}</button>
        <button disabled={busy} onClick={() => begin(false)} className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]">{t("welcome.start")}</button>
        <Link to="/projects" className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]">{t("welcome.resume")}</Link>
      </div>
      <p className="text-sm mt-6">{t("welcome.note")}</p>
      <div className="flex flex-wrap gap-4 text-sm mt-4"><a className="underline" href="https://awakeningeden.org/Awakening-Regeneration" target="_blank" rel="noreferrer">{t("welcome.guide")} ↗</a><a className="underline" href={LINKS.livingLibrary} target="_blank" rel="noreferrer">{t("welcome.library")} ↗</a></div>
    </div>
  </main></div>;
}
