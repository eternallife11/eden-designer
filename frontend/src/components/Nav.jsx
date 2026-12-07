import { Link, useLocation } from "react-router-dom";
import { useI18n } from "@/i18n";
import { TranslationNotice } from "./TranslationNotice";
import { ModeBanner } from "./ModeBanner";
import { LotusMark } from "./LotusMark";
import { LINKS } from "@/data/links";
import { DraftBanner } from "./DraftBanner";
import { StorageIssueBanner } from "./StorageIssueBanner";
import { LanguageSwitcher } from "./LanguageSwitcher";

// Pages whose text is translated. Other routes keep English labels with an "EN" badge and show one notice.
const TRANSLATED = [/^\/$/, /^\/welcome$/, /^\/projects$/, /^\/open$/, /^\/about$/, /^\/project\/[^/]+\/(contour-row|map|summary|visual-plan|scenarios)$/];

export function Nav({ project, right }) {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const untranslated = lang !== "en" && !TRANSLATED.some(r => r.test(pathname));
  // A pill to a page that is still English keeps its English label and carries an EN badge.
  const En = ({ to, id, label, cls = "" }) => <Link to={to} className={`eden-nav-pill hidden sm:inline-flex ${cls.replace(/hidden |inline-flex/g,"").trim()}`} data-testid={id}>{label}{lang !== "en" && <span className="ml-1 rounded bg-white/70 px-1 text-[9px] align-middle" title={t("nav.enBadgeTitle")}>{t("nav.enBadge")}</span>}</Link>;
  return (<>
    <header className="w-full print:hidden border-b border-[color:var(--stone-dark)] bg-[color:var(--parchment-soft)]/88 backdrop-blur sm:sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link to="/" className="flex items-center gap-2" data-testid="nav-home-link">
          <LotusMark size={40} />
          <div className="flex flex-col leading-tight"><span className="serif text-lg text-[color:var(--forest-dark)]">Eden Designer</span><span className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">Awakening Eden</span></div>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
          {project && <>
            <span className="hidden 2xl:inline text-[color:var(--ink-soft)] mr-1"><span className="hand text-base text-[color:var(--forest)]">{project.name}</span></span>
            <Link to={`/project/${project.id}/contour-row`} className="eden-nav-pill" data-testid="nav-contour-row-link">{t("nav.contourRow")}</Link>
            <En to={`/project/${project.id}/quick-advice`} id="nav-quick-advice-link" label="Quick advice" />
            <Link to={`/project/${project.id}/visual-plan`} data-testid="nav-visual-plan-link" className="eden-nav-pill">{t("planner.photo")}</Link>
            <Link to={`/project/${project.id}/map`} className="eden-nav-pill" data-testid="nav-map-link">{t("nav.map")}</Link>
            <En to={`/project/${project.id}/pathways`} id="nav-pathways-link" label="Systems" />
            <En to={`/project/${project.id}/palette`} id="nav-palette-link" label="Plants" />
            <En to={`/project/${project.id}/workspace`} id="nav-design-link" label="Canvas" />
            <En to={`/project/${project.id}/mentor`} id="nav-mentor-link" label="Mentor" />
            <En to={`/project/${project.id}/water`} id="nav-water-link" label="Water" cls="hidden lg:inline-flex" />
            <Link to={`/project/${project.id}/scenarios`} data-testid="nav-scenarios-link" className="eden-nav-pill">{t("planner.compare")}</Link>
            <En to={`/project/${project.id}/foundations`} id="nav-foundations-link" label="Foundations" cls="hidden xl:inline-flex" />
            <En to={`/project/${project.id}/syntropic-designer`} id="nav-syntropic-link" label="Size rows" cls="hidden xl:inline-flex" />
            <En to={`/project/${project.id}/field`} id="nav-field-link" label="Field notes" cls="hidden 2xl:inline-flex" />
            <En to={`/project/${project.id}/experts`} id="nav-experts-link" label="Find help" cls="hidden sm:inline-flex" />
          </>}
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" className="eden-nav-pill hidden 2xl:inline-flex" data-testid="nav-library-link">Living Library</a>
          <Link to="/about" className="eden-nav-pill" data-testid="nav-about-link">{t("nav.about")}</Link>
          <Link to="/welcome" className="eden-nav-pill" data-testid="nav-learn-link">{t("nav.learn")}</Link>
          <Link to="/projects" className="eden-nav-pill" data-testid="nav-projects-link">{t("nav.projects")}</Link>
          <LanguageSwitcher />
          {right}
        </div>
      </div>
    </header>
    <ModeBanner />
    <TranslationNotice />
    {untranslated && <p role="note" className="print:hidden text-xs bg-white/70 border-b border-[color:var(--stone-dark)] px-4 py-2" data-testid="untranslated-notice">{t("nav.untranslated")}</p>}
    {project?.id && <StorageIssueBanner projectId={project.id} />}
    {project?.id && <DraftBanner projectId={project.id} />}
  </>);
}
