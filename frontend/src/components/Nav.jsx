import { Link } from "react-router-dom";
import { LotusMark } from "./LotusMark";
import { LINKS } from "@/data/links";
import { DraftBanner } from "./DraftBanner";
import { StorageIssueBanner } from "./StorageIssueBanner";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Nav({ project, right }) {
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
            <Link to={`/project/${project.id}/contour-row`} className="eden-nav-pill" data-testid="nav-contour-row-link">Contour row</Link>
            <Link to={`/project/${project.id}/quick-advice`} className="eden-nav-pill" data-testid="nav-quick-advice-link">Quick advice</Link>
            <Link to={`/project/${project.id}/visual-plan`} className="eden-nav-pill" data-testid="nav-visual-plan-link">Photo plan</Link>
            <Link to={`/project/${project.id}/map`} className="eden-nav-pill" data-testid="nav-map-link">Map</Link>
            <Link to={`/project/${project.id}/pathways`} className="eden-nav-pill" data-testid="nav-pathways-link">Systems</Link>
            <Link to={`/project/${project.id}/palette`} className="eden-nav-pill" data-testid="nav-palette-link">Plants</Link>
            <Link to={`/project/${project.id}/workspace`} className="eden-nav-pill" data-testid="nav-design-link">Canvas</Link>
            <Link to={`/project/${project.id}/mentor`} className="eden-nav-pill" data-testid="nav-mentor-link">Mentor</Link>
            <Link to={`/project/${project.id}/water`} className="eden-nav-pill hidden lg:inline-flex" data-testid="nav-water-link">Water</Link>
            <Link to={`/project/${project.id}/scenarios`} className="eden-nav-pill hidden lg:inline-flex" data-testid="nav-scenarios-link">Compare</Link>
            <Link to={`/project/${project.id}/foundations`} className="eden-nav-pill hidden xl:inline-flex" data-testid="nav-foundations-link">Foundations</Link>
            <Link to={`/project/${project.id}/syntropic-designer`} className="eden-nav-pill hidden xl:inline-flex" data-testid="nav-syntropic-link">Size rows</Link>
            <Link to={`/project/${project.id}/field`} className="eden-nav-pill hidden 2xl:inline-flex" data-testid="nav-field-link">Field notes</Link>
            <Link to={`/project/${project.id}/experts`} className="eden-nav-pill hidden sm:inline-flex" data-testid="nav-experts-link">Find help</Link>
          </>}
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" className="eden-nav-pill hidden 2xl:inline-flex" data-testid="nav-library-link">Living Library</a>
          <Link to="/welcome" className="eden-nav-pill">Learn</Link>
          <Link to="/projects" className="eden-nav-pill" data-testid="nav-projects-link">Projects</Link>
          <LanguageSwitcher />
          {right}
        </div>
      </div>
    </header>
    {project?.id && <StorageIssueBanner projectId={project.id} />}
    {project?.id && <DraftBanner projectId={project.id} />}
  </>);
}
