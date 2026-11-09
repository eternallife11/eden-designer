import { Link } from "react-router-dom";
import { LotusMark } from "./LotusMark";
import { LINKS } from "@/data/links";

export function Nav({ project, right }) {
  return (
    <header className="w-full print:hidden border-b border-[color:var(--stone-dark)] bg-[color:var(--parchment-soft)]/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-5 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link to="/" className="flex items-center gap-2" data-testid="nav-home-link">
          <LotusMark size={40} />
          <div className="flex flex-col leading-tight">
            <span className="serif text-lg text-[color:var(--forest-dark)]">Eden Designer</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">Awakening Eden</span>
          </div>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
          {project && (
            <span className="hidden sm:inline text-[color:var(--ink-soft)]">
              <span className="hand text-base text-[color:var(--forest)]">{project.name}</span>
            </span>
          )}
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" className="eden-btn-ghost px-3 py-1.5 rounded-full text-xs hidden sm:inline" data-testid="nav-library-link">Living Library</a>
          <a href={LINKS.workWithBenjy} target="_blank" rel="noreferrer" className="eden-btn-ghost px-3 py-1.5 rounded-full text-xs hidden sm:inline" data-testid="nav-benjy-link">Work with Benjy</a>
          <Link to="/projects" className="eden-btn-ghost px-3 py-1.5 rounded-full text-xs" data-testid="nav-projects-link">Projects</Link>
          {right}
        </div>
      </div>
    </header>
  );
}
