import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { listProjects } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { listProjects().then(setProjects).finally(() => setLoading(false)); }, []);

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="max-w-4xl mx-auto px-5 py-10">
        <h1 className="serif text-3xl text-[color:var(--forest-dark)]">Your projects</h1>
        <p className="text-sm text-[color:var(--ink-soft)] mt-1">Everything saves automatically as you work.</p>
        <div className="mt-6 flex flex-col gap-3" data-testid="projects-list">
          {loading && <div className="text-sm text-[color:var(--ink-soft)]">Loading…</div>}
          {!loading && projects.length === 0 && (
            <div className="parchment-card rounded-2xl p-6 text-sm">
              No projects yet. <Link to="/" className="underline text-[color:var(--forest)]">Begin one from the landing page</Link>.
            </div>
          )}
          {projects.map(p => (
            <Link key={p.id} to={`/project/${p.id}/workspace`}
              data-testid={`project-item-${p.id}`}
              className="parchment-card rounded-2xl p-4 flex items-center justify-between hover:-translate-y-0.5 transition-transform">
              <div>
                <div className="serif text-xl text-[color:var(--forest-dark)]">{p.name}</div>
                <div className="text-xs text-[color:var(--ink-soft)] mt-1">Pathway: {p.pathway} · updated {new Date(p.updated_at).toLocaleString()}</div>
              </div>
              <Button variant="outline" className="eden-btn-ghost rounded-full text-xs">Open →</Button>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
