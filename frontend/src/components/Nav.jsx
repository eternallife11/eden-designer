import { LocalText } from "@/i18n/LocalText";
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
const TRANSLATED = [/^\/project\/[^/]+\/studio$/, /^\/$/, /^\/welcome$/, /^\/place$/, /^\/projects$/, /^\/open$/, /^\/about$/, /^\/guides(\/[a-z]+)?$/, /^\/project\/[^/]+\/(contour-row|planting-day|map|summary|visual-plan|scenarios|journey|maps)$/];

// Secondary pages: inline from tablet width up (some only on wide screens); on phones they live in a "More" menu.
// en: the page is still English (label kept in English, with an EN badge).  wide: tailwind breakpoint below which it hides inline.
const SECONDARY = [
  { path: "studio", id: "nav-studio-link", key: "journey.tool.studio" },
  { path: "visual-plan", id: "nav-visual-plan-link", key: "planner.photo" },
  { path: "scenarios", id: "nav-scenarios-link", key: "planner.compare" },
  { path: "maps", id: "nav-maps-link", key: "journey.tool.wishlist", wide: "lg" },
  { path: "workspace", id: "nav-design-link", label: "Canvas", en: true },
  { path: "palette", id: "nav-palette-link", label: "Plants", en: true },
  { path: "quick-advice", id: "nav-quick-advice-link", label: "Quick advice", en: true },
  { path: "pathways", id: "nav-pathways-link", label: "Systems", en: true },
  { path: "mentor", id: "nav-mentor-link", label: "Companion", en: true },
  { path: "water", id: "nav-water-link", label: "Water", en: true, wide: "lg" },
  { path: "foundations", id: "nav-foundations-link", label: "Foundations", en: true, wide: "xl" },
  { path: "syntropic-designer", id: "nav-syntropic-link", label: "Size rows", en: true, wide: "xl" },
  { path: "field", id: "nav-field-link", label: "Field notes", en: true, wide: "2xl" },
  { path: "experts", id: "nav-experts-link", label: "Find help", en: true, wide: "xl" },
];
const INLINE = { undefined: "hidden sm:inline-flex", lg: "hidden lg:inline-flex", xl: "hidden xl:inline-flex", "2xl": "hidden 2xl:inline-flex" };

export function Nav({ project, right }) {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const untranslated = lang.startsWith("pt") && !TRANSLATED.some(r => r.test(pathname));
  const badge = <span className="ml-1 rounded bg-white/70 px-1 text-[9px] align-middle" title={t("nav.enBadgeTitle")}>{t("nav.enBadge")}</span>;
  const label = (l) => <>{l.key ? t(l.key) : l.label}{l.en && lang !== "en" && badge}</>;
  const secondary = project ? SECONDARY : [];
  return (<>
    <header className="w-full print:hidden border-b border-[color:var(--stone-dark)] bg-[color:var(--parchment-soft)]/88 backdrop-blur sm:sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link to="/" className="flex items-center gap-2" data-testid="nav-home-link">
          <LotusMark size={40} />
          <div className="flex flex-col leading-tight"><span className="serif text-lg text-[color:var(--forest-dark)]"><LocalText id="ui.fb15283b131e"/></span><span className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--ink-soft)]"><LocalText id="ui.cf243c6d5105"/></span></div>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
          {project && <>
            <span className="hidden 2xl:inline text-[color:var(--ink-soft)] mr-1"><span className="hand text-base text-[color:var(--forest)]">{project.name}</span></span>
            <Link to={`/project/${project.id}/journey`} className="eden-nav-pill" data-testid="nav-journey-link">{t("journey.nav")}</Link>
            <Link to={`/project/${project.id}/contour-row`} className="eden-nav-pill" data-testid="nav-contour-row-link">{t("nav.contourRow")}</Link>
            <Link to={`/project/${project.id}/map`} className="eden-nav-pill" data-testid="nav-map-link">{t("nav.map")}</Link>
          </>}
          {secondary.map(l => <Link key={l.id} to={`/project/${project.id}/${l.path}`} className={`eden-nav-pill ${INLINE[l.wide]}`} data-testid={l.id}>{label(l)}</Link>)}
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" className="eden-nav-pill hidden 2xl:inline-flex" data-testid="nav-library-link"><LocalText id="ui.b0c7b36d7425"/></a>
          <Link to="/welcome" className="eden-nav-pill hidden sm:inline-flex" data-testid="nav-learn-link">{t("nav.learn")}</Link>
          <Link to="/guides" className="eden-nav-pill hidden sm:inline-flex" data-testid="nav-guides-link">{t("fg.nav")}</Link>
          <Link to="/about" className="eden-nav-pill" data-testid="nav-about-link">{t("nav.about")}</Link>
          <details className="relative sm:hidden" data-testid="nav-more">
            <summary className="eden-nav-pill cursor-pointer list-none">{t("nav.more")} ▾</summary>
            <div className="absolute left-0 z-50 mt-2 w-64 max-h-[70vh] overflow-y-auto rounded-2xl border border-[color:var(--stone-dark)] bg-[color:var(--parchment-soft)] p-2 shadow-lg grid gap-1">
              {pathname.endsWith("/studio") && project && <>
                <Link to={`/project/${project.id}/journey`}>{t("journey.nav")}</Link>
                <Link to={`/project/${project.id}/contour-row`}>{t("nav.contourRow")}</Link>
                <Link to={`/project/${project.id}/map`}>{t("nav.map")}</Link>
                <Link to="/projects">{t("nav.projects")}</Link><Link to="/about">{t("nav.about")}</Link>
              </>}
              {secondary.map(l => <Link key={l.id} to={`/project/${project.id}/${l.path}`} className="eden-nav-pill justify-start" data-testid={`more-${l.id}`}>{label(l)}</Link>)}
              <Link to="/guides" className="eden-nav-pill justify-start" data-testid="more-guides-link">{t("fg.nav")}</Link>
              <Link to="/welcome" className="eden-nav-pill justify-start">{t("nav.learn")}</Link>
              <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" className="eden-nav-pill justify-start"><LocalText id="ui.b0c7b36d7425"/></a>
            </div>
          </details>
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
