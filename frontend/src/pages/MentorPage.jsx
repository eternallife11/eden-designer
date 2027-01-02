import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { EdenMentor } from "@/components/EdenMentor";
import { getProject, cacheProject, readCache } from "@/lib/api";
import { toast } from "sonner";

export default function MentorPage(){
  const {id}=useParams(); const [project,setProject]=useState(null);
  useEffect(()=>{(async()=>{try{const p=await getProject(id);setProject(p);cacheProject(p);}catch{const c=readCache(id);if(c)setProject(c);else toast.error("Could not load project");}})();},[id]);
  if(!project)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-4xl mx-auto px-4 sm:px-5 py-8">
    <section className="max-w-3xl"><span className="chip">Eden Mentor</span><h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-2">A regenerative design companion that knows the project, not an oracle.</h1><p className="mt-3 text-[color:var(--ink-soft)]">Ask about patterns, species roles, field checks, succession, access, poultry integration, planting phases or what to verify next. Eden Mentor uses the project facts already recorded and names important unknowns instead of inventing certainty.</p></section>
    <div className="mt-7"><EdenMentor projectId={id} page="mentor-page"/></div>
    <section className="mt-6 parchment-card rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between"><div><div className="serif text-xl text-[color:var(--forest-dark)]">Keep questions connected to the drawing</div><p className="text-xs text-[color:var(--ink-soft)] mt-1">Sketch first, ask better questions, then walk the land again.</p></div><div className="flex gap-2"><Link to={`/project/${id}/visual-plan`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Visual Planner →</Link><Link to={`/project/${id}/workspace`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Living Canvas →</Link></div></section>
  </main></div>;
}
