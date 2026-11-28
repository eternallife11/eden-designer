import { useState } from "react";
import { Link } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { ExportButton } from "@/components/ExportButton";
import { ContourRowReport } from "@/components/print/ContourRowReport";
import { useI18n } from "@/i18n";
import { pilotBrief } from "@/lib/pilotBrief";

/** Report page for a project that holds only the planting-row pilot: one language, printable, exportable. */
export default function PilotSummary({ project }) {
  const { t, fmtD } = useI18n();
  const [briefOpen, setBriefOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const brief = pilotBrief(project, t);
  const mapItems = (project.state?.mapPlan?.features || []).filter(f => !f.properties?.coordinatePoint).length;
  async function copy() { setBriefOpen(true); setCopied(false); try { await navigator.clipboard.writeText(brief); setCopied(true); } catch { /* the text stays selectable below */ } }
  return (
    <div className="min-h-screen">
      <Nav project={project} right={<div className="flex items-center gap-2">
        <button type="button" onClick={() => window.print()} className="eden-btn-ghost rounded-full text-xs min-h-[40px] px-4 border border-[color:var(--stone-dark)]" data-testid="summary-print-btn">{t("ps.print")}</button>
        <ExportButton projectId={project.id} name={project.name} testId="summary-export-btn" className="eden-btn-ghost rounded-full text-xs min-h-[40px] px-4 border border-[color:var(--stone-dark)]" />
      </div>} />
      <section className="max-w-3xl mx-auto px-5 py-8 print:py-0 print:max-w-none">
        <div className="print-summary parchment-card rounded-2xl p-6 print:shadow-none print:rounded-none" data-testid="pilot-summary">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-widest text-[color:var(--moss)]">{t("ps.kicker")}</div>
              <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-1">{project.name}</h1>
              <p className="text-xs text-[color:var(--ink-soft)] mt-1">{t("ps.generated", { date: fmtD(new Date()) })}</p>
            </div>
            <span className="chip shrink-0">{t("ps.concept")}</span>
          </div>
          <section className="mt-5">
            <h2 className="serif text-2xl text-[color:var(--forest-dark)] border-b border-[color:var(--stone-dark)] pb-1">{t("ps.section")}</h2>
            <div className="mt-3"><ContourRowReport row={project.state.contourRow} /></div>
          </section>
          {mapItems > 0 && <p className="mt-4 text-xs">{t("ps.mapNote", { n: mapItems })}</p>}
          <p className="mt-4 text-xs text-[color:var(--ink-soft)]">{t("ps.fixed")}</p>
          <p className="mt-2 text-xs text-[color:var(--ink-soft)]">{t("ps.disclaimer")}</p>
          <div className="mt-6 print:hidden flex flex-wrap gap-2">
            <Link to={`/project/${project.id}/contour-row`} className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]">{t("ps.back")}</Link>
            <button type="button" className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]" data-testid="copy-project-brief" onClick={copy}>{t("ps.brief")}</button>
          </div>
          {briefOpen && <div className="mt-3 print:hidden"><p role="status" className="text-sm">{copied ? t("ps.briefCopied") : t("ps.briefFail")}</p>
            <label className="text-sm">{t("ps.briefLabel")}<textarea readOnly value={brief} className="mt-2 w-full min-h-[220px] rounded-xl border bg-white/70 p-3 text-sm" data-testid="project-brief-text" /></label></div>}
        </div>
      </section>
    </div>
  );
}
