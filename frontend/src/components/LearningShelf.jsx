import { LINKS } from "@/data/links";
import { resourcesFor } from "@/data/learningResources";

const KIND_TONE = {
  "Living Library": "#3B7B7E",
  "Book": "#8A6B3F",
  "Book / teacher": "#8A6B3F",
  "Film": "#8B6D9A",
  "Teacher / video learning": "#6B8F5A",
  "Foundational practitioner source": "#2F5D3A",
  "Mediterranean project": "#C97455",
  "Mediterranean syntropic project": "#C97455",
  "Planning framework": "#2F5D3A",
  "Scientific / technical guidance": "#3B7B7E",
};

export function LearningShelf({ topics = [], limit = 5, title = "Learn while you design", intro = "A few useful doorways for this exact part of the journey. Go deeper when curiosity is alive, then come back to the land." }) {
  const resources = resourcesFor(topics, limit);
  if (!resources.length) return null;
  return (
    <section className="mt-10 parchment-card rounded-3xl p-5 sm:p-6" data-testid="learning-shelf">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <span className="chip">Awakening Eden Living Library</span>
          <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">{title}</h2>
          <p className="text-sm text-[color:var(--ink-soft)] mt-2">{intro}</p>
        </div>
        <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" className="eden-btn-ghost rounded-full px-4 py-2 text-xs">
          Explore full Living Library →
        </a>
      </div>

      <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {resources.map(resource => {
          const tone = KIND_TONE[resource.kind] || "#6B8F5A";
          return (
            <a key={resource.id} href={resource.href} target="_blank" rel="noreferrer"
              className="botanical-card rounded-2xl p-4 block transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[color:var(--teal-water)]"
              data-testid={`learning-resource-${resource.id}`}>
              <div className="text-[10px] uppercase tracking-widest" style={{ color: tone }}>{resource.kind}</div>
              <div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{resource.title}</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">{resource.description}</p>
              <div className="text-xs text-[color:var(--forest)] mt-3">Continue learning ↗</div>
            </a>
          );
        })}
      </div>
      <p className="text-[11px] text-[color:var(--ink-soft)] mt-4">External teachers and projects are learning references, not endorsements of every claim or practice. Eden keeps site decisions accountable to your actual land, evidence and field observation.</p>
    </section>
  );
}
